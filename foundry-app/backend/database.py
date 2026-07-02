"""
Database layer: SQLAlchemy engine, Session, ORM model definitions.

Schema is shaped to match the React frontend's mock objects (seedProblems in
foundry-innovation-hub.jsx) as closely as possible: title / dept / summary / upvotes /
status / creator / solutions[] / comments[].

Uses a local SQLite file usecases.db. Tables are created automatically on app startup.
"""
from datetime import datetime

from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Boolean, Text, ForeignKey
from sqlalchemy.orm import declarative_base, relationship, sessionmaker, Session

SQLALCHEMY_DATABASE_URL = "sqlite:///./usecases.db"

# check_same_thread=False is required for SQLite + FastAPI multi-threaded access
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


class UserModel(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    points = Column(Integer, default=0)

    use_cases = relationship("UseCaseModel", back_populates="author")


class UseCaseModel(Base):
    __tablename__ = "use_cases"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False, index=True)
    dept = Column(String, nullable=True, default="Production")
    focus = Column(String, nullable=True)  # management focus-area id, e.g. "F1" — frontend-only concept for now
    summary = Column(Text, nullable=False)
    author_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Client-controlled workflow state (open / review / approved / closed, etc.) — the
    # backend trusts whatever the frontend sends (defaults to "open") and does NOT
    # overwrite it with the AI review outcome. The AI review result is stored separately
    # in the is_duplicate / is_too_big fields below.
    status = Column(String, default="open")
    upvotes = Column(Integer, default=1)

    # AI review result fields (from the SiliconFlow duplicate/scope review) — informational,
    # never drive `status`.
    is_duplicate = Column(Boolean, default=False)
    duplicate_case_id = Column(Integer, nullable=True)
    is_too_big = Column(Boolean, default=False)
    suggested_sub_cases = Column(Text, nullable=True)  # JSON-encoded list[str]

    author = relationship("UserModel", back_populates="use_cases")
    solutions = relationship("SolutionModel", back_populates="use_case", cascade="all, delete-orphan")


class SolutionModel(Base):
    """A rival approach proposed for a use case. Matches the `solutions[]` shape in the
    frontend's mock data: {id, title, author, upvotes, approach, comme