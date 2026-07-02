"""ORM models.

Deliberately WITHOUT real names or employee IDs (data protection) and
WITHOUT evaluation or solution fields (the bot only collects information).
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


def _new_uuid() -> str:
    return str(uuid.uuid4())


def _now() -> datetime:
    return datetime.now(timezone.utc)


class ChatSession(Base):
    """A survey session of an employee (anonymous)."""

    __tablename__ = "chat_sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_new_uuid)

    abteilung: Mapped[str | None] = mapped_column(String(200), nullable=True)
    rolle: Mapped[str | None] = mapped_column(String(200), nullable=True)
    # "Problem" or "Idea"
    kategorie: Mapped[str | None] = mapped_column(String(50), nullable=True)

    # in_progress | completed (all questions answered) | ended (via
    # /chat/end) | abandoned
    status: Mapped[str] = mapped_column(String(20), default="in_progress")

    current_question_index: Mapped[int] = mapped_column(Integer, default=0)

    # State of the follow-up logic (persisted so it survives a server
    # restart):
    # - pending_followup: text of the currently open follow-up, else NULL.
    # - followup_count: follow-ups already asked for the CURRENT question;
    #   counts against MAX_FOLLOWUPS_PER_QUESTION and prevents infinite loops.
    pending_followup: Mapped[str | None] = mapped_column(Text, nullable=True)
    followup_count: Mapped[int] = mapped_column(Integer, default=0)

    started_at: Mapped[datetime] = mapped_column(DateTime, default=_now)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    answers: Mapped[list["Answer"]] = relationship(
        back_populates="session",
        cascade="all, delete-orphan",
        order_by="Answer.created_at",
    )


class Answer(Base):
    """A single answer within a session."""

    __tablename__ = "answers"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_new_uuid)
    session_id: Mapped[str] = mapped_column(ForeignKey("chat_sessions.id"))

    question_id: Mapped[str] = mapped_column(String(100))
    question_text: Mapped[str] = mapped_column(Text)
    answer_text: Mapped[str] = mapped_column(Text)

    # True if the answer was given in response to an AI-generated follow-up.
    is_followup: Mapped[bool] = mapped_column(Boolean, default=False)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)

    session: Mapped[ChatSession] = relationship(back_populates="answers")
