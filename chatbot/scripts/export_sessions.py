"""Batch export of completed sessions as JSON.

Usage (from the project directory chatbot/):

    python -m scripts.export_sessions --output export.json
    python -m scripts.export_sessions --since 2026-07-01

Exports all sessions with status == "completed" as a JSON list –
as input for the separate, later analysis step.
"""

import argparse
import json
import sys
from datetime import datetime
from pathlib import Path

# Also allows direct invocation (python scripts/export_sessions.py).
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.database import SessionLocal, init_db  # noqa: E402
from app.models import ChatSession  # noqa: E402


def export_sessions(output: str, since: datetime | None) -> int:
    """Writes all completed sessions to the output file.

    Returns: number of exported sessions.
    """
    db = SessionLocal()
    try:
        query = db.query(ChatSession).filter(ChatSession.status == "completed")
        if since is not None:
            query = query.filter(ChatSession.completed_at >= since)
        sessions = query.order_by(ChatSession.completed_at).all()

        daten = []
        for session in sessions:
            daten.append(
                {
                    "session_id": session.id,
                    "department": session.abteilung,
                    "role": session.rolle,
                    "category": session.kategorie,
                    "started_at": session.started_at.isoformat() if session.started_at else None,
                    "completed_at": session.completed_at.isoformat() if session.completed_at else None,
                    "answers": [
                        {
                            "question_id": antwort.question_id,
                            "question_text": antwort.question_text,
                            "answer": antwort.answer_text,
                            "is_followup": antwort.is_followup,
                        }
                        for antwort in session.answers
                    ],
                }
            )

        with open(output, "w", encoding="utf-8") as f:
            json.dump(daten, f, ensure_ascii=False, indent=2)

        return len(daten)
    finally:
        db.close()


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Exports completed chatbot sessions as JSON."
    )
    parser.add_argument(
        "--output",
        default="export.json",
        help="Path of the output file (default: export.json)",
    )
    parser.add_argument(
        "--since",
        default=None,
        help="Only sessions completed since this ISO date "
        "(e.g. 2026-07-01 or 2026-07-01T12:00:00)",
    )
    args = parser.parse_args()

    since = None
    if args.since:
        try:
            since = datetime.fromisoformat(args.since)
        except ValueError:
            parser.error(f"Invalid ISO date: {args.since}")

    init_db()
    anzahl = export_sessions(args.output, since)
    print(f"Exported {anzahl} session(s) to {args.output}.")


if __name__ == "__main__":
    main()
