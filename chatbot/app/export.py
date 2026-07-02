"""Export of a single session to a JSON file in the sessions/ directory.

Shared by the natural-completion path (conversation.py) and the manual
"End conversation" endpoint (main.py), so both paths write the same file.
"""

import json
from pathlib import Path

from . import config
from .models import ChatSession

# sessions/ lives in the project root (one level above the app package).
SESSIONS_DIR = Path(config.BASE_DIR).parent / "sessions"


def write_session_json(session: ChatSession) -> Path:
    """Writes sessions/session_<session_id>.json for the given session.

    The file contains the structured answers plus a readable transcript
    reconstructed from the stored answers (follow-ups in their original
    position). Returns the path of the written file.
    """
    # Imported lazily to avoid a circular import (conversation imports export).
    from .conversation import WILLKOMMEN

    answers = []
    transcript = [{"role": "bot", "text": WILLKOMMEN}]
    for answer in session.answers:
        answers.append(
            {
                "question_id": answer.question_id,
                "question_text": answer.question_text,
                "answer": answer.answer_text,
                "is_followup": answer.is_followup,
            }
        )
        transcript.append({"role": "bot", "text": answer.question_text})
        transcript.append({"role": "user", "text": answer.answer_text})

    data = {
        "session_id": session.id,
        "status": session.status,
        "category": session.kategorie,
        "department": session.abteilung,
        "started_at": session.started_at.isoformat() if session.started_at else None,
        "ended_at": session.completed_at.isoformat() if session.completed_at else None,
        "answers": answers,
        "transcript": transcript,
    }

    SESSIONS_DIR.mkdir(parents=True, exist_ok=True)
    file_path = SESSIONS_DIR / f"session_{session.id}.json"
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    return file_path
