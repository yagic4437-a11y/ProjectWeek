"""Conversation logic: fixed state machine over the question catalog.

Flow:
- The questions always come in the order defined in questions.yaml.
- Questions with an ask_if condition ("<question_id> == <value>") are only
  asked if a previously stored answer matches; otherwise they are skipped
  silently (also several in a row).
- Every answer is stored; category and department are additionally
  maintained on the session (DB fields kategorie/abteilung).
- Only for questions with needs_followup: true is the Mistral API asked
  whether ONE follow-up question should be posed – and only as long as
  MAX_FOLLOWUPS_PER_QUESTION has not been reached yet. The follow-up that
  gets asked is counted immediately (otherwise infinite loop).
- session.pending_followup indicates whether the next incoming answer
  is a follow-up answer (is_followup=True).
"""

from datetime import datetime, timezone
from functools import lru_cache

import yaml
from sqlalchemy.orm import Session

from . import config
from .export import write_session_json
from .mistral_client import check_needs_followup
from .models import Answer, ChatSession

WILLKOMMEN = (
    "Hello! I collect information about problems you're facing at work and "
    "ideas for AI applications. I don't evaluate anything and don't suggest "
    "solutions – I only ask questions and record your answers for a later, "
    "separate analysis. When you're finished, please click the "
    '"End conversation" button to save your input. Note: You are chatting '
    "with an AI-assisted bot."
)

ABSCHLUSS = (
    "Thank you very much! Your input has been fully saved and will be "
    "analyzed in a separate step. You can close this window now."
)

BEREITS_ABGESCHLOSSEN = (
    "This survey has already been completed. Please start a new session via "
    "/chat/start if you would like to contribute further points."
)


@lru_cache(maxsize=1)
def load_questions() -> list[dict]:
    """Loads the question catalog from the YAML file (once, cached)."""
    with open(config.QUESTIONS_FILE, "r", encoding="utf-8") as f:
        data = yaml.safe_load(f)
    return data["questions"]


def format_question(question: dict) -> str:
    """Formats a question for display, incl. options for choice questions."""
    text = question["text"]
    if question["type"] == "choice":
        optionen = " / ".join(question["options"])
        text += f" (Please answer with: {optionen})"
    return text


def start_session(db: Session) -> tuple[ChatSession, str]:
    """Creates a new session and returns the greeting + first question."""
    session = ChatSession()
    db.add(session)
    db.commit()
    db.refresh(session)

    questions = load_questions()
    # Skip any leading questions whose ask_if condition is not met (no
    # answers exist yet, so every conditional question would be skipped).
    session.current_question_index = _skip_unmet(db, session, questions, 0)
    db.commit()

    erste_frage = format_question(questions[session.current_question_index])
    return session, f"{WILLKOMMEN}\n\n{erste_frage}"


def process_answer(db: Session, session: ChatSession, answer_text: str) -> tuple[str, bool]:
    """Processes an incoming answer.

    Returns: (message to the employee, finished).
    """
    if session.status != "in_progress":
        return BEREITS_ABGESCHLOSSEN, True

    questions = load_questions()
    question = questions[session.current_question_index]
    answer_text = answer_text.strip()

    # Case 1: A follow-up question is currently open -> this answer belongs
    # to the follow-up and is stored with is_followup=True.
    if session.pending_followup is not None:
        _save_answer(db, session, question["id"], session.pending_followup, answer_text, is_followup=True)
        session.pending_followup = None
        return _advance(db, session, questions)

    # Case 2: Answer to the regular question.
    # Required questions must not be answered with an empty string.
    if question["required"] and not answer_text:
        db.commit()
        return (
            "This question is important for the later analysis – please give "
            f"a short answer.\n\n{format_question(question)}",
            False,
        )

    # For choice questions the answer must match one of the options.
    if question["type"] == "choice":
        treffer = _match_option(answer_text, question["options"])
        if treffer is None:
            db.commit()
            return (
                f"Please choose one of the options.\n\n{format_question(question)}",
                False,
            )
        answer_text = treffer

    _save_answer(db, session, question["id"], question["text"], answer_text, is_followup=False)

    # Additionally maintain category/department on the session (the DB
    # fields keep their original names kategorie/abteilung).
    if question["id"] == "category":
        session.kategorie = answer_text
    elif question["id"] == "department":
        session.abteilung = answer_text

    # Possibly ask a follow-up question – only if allowed and the limit for
    # THIS question has not been reached yet.
    if (
        question.get("needs_followup")
        and answer_text
        and session.followup_count < config.MAX_FOLLOWUPS_PER_QUESTION
    ):
        needs, followup = check_needs_followup(question["text"], answer_text)
        if needs and followup:
            # Count immediately so the used follow-up counts against the
            # limit and no infinite loop can occur.
            session.followup_count += 1
            session.pending_followup = followup
            db.commit()
            return followup, False

    return _advance(db, session, questions)


def _advance(db: Session, session: ChatSession, questions: list[dict]) -> tuple[str, bool]:
    """Moves on to the next askable question or completes the session."""
    session.followup_count = 0
    session.pending_followup = None
    session.current_question_index = _skip_unmet(
        db, session, questions, session.current_question_index + 1
    )

    if session.current_question_index >= len(questions):
        session.status = "completed"
        session.completed_at = datetime.now(timezone.utc)
        db.commit()
        write_session_json(session)
        return ABSCHLUSS, True

    naechste = format_question(questions[session.current_question_index])
    db.commit()
    return naechste, False


def _skip_unmet(db: Session, session: ChatSession, questions: list[dict], index: int) -> int:
    """Returns the index of the next question whose ask_if condition is met.

    Skips over any number of consecutive questions whose condition fails;
    may return len(questions) if no askable question is left.
    """
    while index < len(questions) and not _condition_met(db, session, questions[index]):
        index += 1
    return index


def _condition_met(db: Session, session: ChatSession, question: dict) -> bool:
    """Evaluates an ask_if condition ("<question_id> == <value>") against the
    answers already stored in this session. No condition = always asked."""
    condition = question.get("ask_if")
    if not condition:
        return True

    question_id, _, expected = condition.partition("==")
    question_id = question_id.strip()
    expected = expected.strip()

    stored = (
        db.query(Answer)
        .filter(
            Answer.session_id == session.id,
            Answer.question_id == question_id,
            Answer.is_followup.is_(False),
        )
        .order_by(Answer.created_at.desc())
        .first()
    )
    return stored is not None and stored.answer_text == expected


def _save_answer(
    db: Session,
    session: ChatSession,
    question_id: str,
    question_text: str,
    answer_text: str,
    is_followup: bool,
) -> None:
    """Stores an answer for the session."""
    db.add(
        Answer(
            session_id=session.id,
            question_id=question_id,
            question_text=question_text,
            answer_text=answer_text,
            is_followup=is_followup,
        )
    )


def _match_option(answer_text: str, options: list[str]) -> str | None:
    """Matches an input to an option case-insensitively (or None)."""
    for option in options:
        if answer_text.lower() == option.lower():
            return option
    return None
