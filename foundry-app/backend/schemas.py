"""
Pydantic models (API request/response schemas), kept separate from the ORM models in
database.py. Response shapes are written to match the frontend's mock objects field-for-field
(see seedProblems in foundry-innovation-hub.jsx / mapUseCase in the *-v2.jsx frontend).
"""
from typing import List, Optional

from pydantic import BaseModel, Field


class UseCaseCreate(BaseModel):
    """POST /api/use-cases body. Aligned with the payload Intake's postSummary() sends:
    {title, dept, summary, status: "open", upvotes: 1, author_id, focus}."""
    title: str
    dept: Optional[str] = "Production"
    summary: str
    status: Optional[str] = "open"   # trusted as-is — NOT overwritten by the AI review
    upvotes: Optional[int] = 1
    author_id: int
    focus: Optional[str] = None


class CommentCreate(BaseModel):
    """POST /api/use-cases/{id}/comments body. solution_id is optional — omitted/null means
    a problem-level comment, present means a comment on that specific solution."""
    author_id: int
    content: str
    solution_id: Optional[int] = None
    score: Optional[int] = Field(default=None, ge=1, le=5)  # unused by the current frontend, kept for later


class CommentOut(BaseModel):
    id: int
    who: str
    text: str


class SolutionOut(BaseModel):
    id: int
    title: str
    author: Optional[str] = None
    upvotes: int = 0
    approach: Optional[str] = None
    comments: List[CommentOut] = Field(default_factory=list)


class UseCaseOut(BaseModel):
    id: int
    title: str
    dept: Optional[str] = None
    focus: Option