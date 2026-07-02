import json
from datetime import datetime
from typing import List, Optional

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import ai_reviewer
import schemas
from database import CommentModel, SolutionModel, UseCaseModel, UserModel, get_db, init_db

app = FastAPI(title="Foundry Innovation Hub API")

# CORS — wide open so the React frontend (any origin/port) never hits a CORS error.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    init_db()


def _ensure_user(db: Session, author_id: int) -> UserModel:
    """Auto-creates a placeholder user if author_id isn't registered yet.
    Real auth isn't wired up — this just gives every use case/comment a valid owner."""
    user = db.query(UserModel).filter(UserModel.id == author_id).first()
    if user is None:
        user = UserModel(
            id=author_id,
            name=f"User #{author_id}",
            email=f"user{author_id}@example.com",
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    return user


def _time_ago(dt: datetime) -> str:
    diff = datetime.utcnow() - dt
    mins = int(diff.total_seconds() // 60)
    if mins < 1:
        return "just now"
    if mins < 60:
        return f"{mins}m"
    hrs = mins // 60
    if hrs < 24:
        return f"{hrs}h"
    return f"{hrs // 24}d"


def _comment_to_schema(c: CommentModel) -> schemas.CommentOut:
    return schemas.CommentOut(id=c.id, who=f"User #{c.author_id}", text=c.content)


def _solution_to_schema(s: SolutionModel, db: Session) -> schemas.SolutionOut:
    comments = (
        db.query(CommentModel)
        .filter(CommentModel.solution_id == s.id)
        .order_by(CommentModel.created_at.asc())
        .all()
    )
    return schemas.SolutionOut(
        id=s.id, title=s.title, author=s.author, upvotes=s.upvotes,
        approach=s.approach, comments=[_comment_to_schema(c) for c in comments],
    )


def _use_case_to_schema(uc: UseCaseModel, db: Session) -> schemas.UseCaseOut:
    top_comments = (
        db.query(CommentModel)
        .filter(CommentModel.use_case_id == uc.id, CommentModel.solution_id.is_(None))
        .order_by(CommentModel.created_at.asc())
        .all()
    )
    solutions = (
        db.query(SolutionModel)
        .filter(SolutionModel.use_case_id == uc.id)
        .order_by(SolutionModel.created_at.asc())
        .all()
    )
    return schemas.UseCaseOut(
        id=uc.id,
        title=uc.title,
        dept=uc.dept,
        focus=uc.focus,
        creator=uc.author.name if uc.author else f"User #{uc.author_id}",
        ago=_time_ago(uc.created_at),
        upvotes=uc.upvotes,
        status=uc.status,
        summary=uc.summary,
        comments=[_comment_to_schema(c) for c in top_comments],
        solutions=[_solution_to_schema(s, db) for s in solutions],
        is_duplicate=uc.is_duplicate,
        duplicate_case_id=uc.duplicate_case_id,
        is_too_big=uc.is_too_big,
        suggested_sub_cases=json.loads(uc.suggested_sub_cases) if uc.suggested_sub_cases else [],
    )


# ---- GET /api/use-cases --