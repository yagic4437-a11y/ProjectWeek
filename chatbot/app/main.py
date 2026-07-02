"""FastAPI app: HTTP interface of the survey chatbot."""

from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from sqlalchemy.orm import Session

from . import conversation
from .database import get_db, init_db
from .export import write_session_json
from .models import ChatSession


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables on startup.
    init_db()
    yield


app = FastAPI(
    title="Internal Survey Chatbot",
    description=(
        "Collects problems from day-to-day work and ideas for AI applications "
        "in a structured way. Does not evaluate anything and does not suggest "
        "solutions."
    ),
    lifespan=lifespan,
)

# CORS — wide open so the Foundry Innovation Hub frontend (any origin/port)
# can call this service from the Intake tab.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

STATIC_DIR = Path(__file__).parent / "static"
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/", include_in_schema=False)
def index() -> FileResponse:
    """Serves the chat UI."""
    return FileResponse(STATIC_DIR / "index.html")


class ChatResponse(BaseModel):
    """Uniform response format of both chat endpoints."""

    message: str
    session_id: str
    finished: bool


class MessageRequest(BaseModel):
    """Incoming message from an employee."""

    session_id: str
    answer: str


class EndRequest(BaseModel):
    """Request to end a conversation and save its data."""

    session_id: str


@app.post("/chat/start", response_model=ChatResponse)
def chat_start(db: Session = Depends(get_db)) -> ChatResponse:
    """Starts a new survey and returns the first question."""
    session, message = conversation.start_session(db)
    return ChatResponse(message=message, session_id=session.id, finished=False)


@app.post("/chat/message", response_model=ChatResponse)
def chat_message(request: MessageRequest, db: Session = Depends(get_db)) -> ChatResponse:
    """Accepts an answer and returns the next question,
    a follow-up question, or the closing message."""
    session = db.get(ChatSession, request.session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Unknown session_id.")

    message, finished = conversation.process_answer(db, session, request.answer)
    return ChatResponse(message=message, session_id=session.id, finished=finished)


@app.post("/chat/end", response_model=ChatResponse)
def chat_end(request: EndRequest, db: Session = Depends(get_db)) -> ChatResponse:
    """Ends a conversation and saves its data as a JSON file in sessions/."""
    session = db.get(ChatSession, request.session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Unknown session_id.")

    # A naturally finished session keeps its "completed" status.
    if session.status != "completed":
        session.status = "ended"
    if session.completed_at is None:
        session.completed_at = datetime.now(timezone.utc)
    db.commit()

    write_session_json(session)
    return ChatResponse(
        message="Your input has been saved.", session_id=session.id, finished=True
    )


@app.get("/chat/{session_id}/answers")
def chat_answers(session_id: str, db: Session = Depends(get_db)) -> dict:
    """Returns the structured answers collected so far for a session.

    Used by the Foundry Innovation Hub frontend to turn a finished (or
    ended) survey into a Community Board use case: one regular answer per
    question_id (AI follow-up answers are omitted here — they're
    clarifications, not separate fields), plus the two fields already
    tracked on the session itself (category, department) for convenience.
    """
    session = db.get(ChatSession, session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Unknown session_id.")

    answers: dict[str, str] = {}
    for answer in session.answers:
        if not answer.is_followup:
            answers[answer.question_id] = answer.answer_text

    return {
        "session_id": session.id,
        "status": session.status,
        "category": session.kategorie,
        "department": session.abteilung,
        "answers": answers,
    }


@app.get("/health")
def health() -> dict:
    """Simple health check."""
    return {"status": "ok"}
