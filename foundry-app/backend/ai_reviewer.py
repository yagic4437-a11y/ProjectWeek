"""
Uses the OpenAI-compatible SDK (AsyncOpenAI) to call Qwen2.5-7B-Instruct hosted on
SiliconFlow, acting as an "AI use case reviewer".

Responsibilities:
  1. Send the new use case + the most recent 20 historical use cases to the model as context
  2. Force the model to return only structured JSON
  3. Parse and validate that JSON, returning a Python dict for main.py to use

This result is informational only — main.py stores it in is_duplicate / duplicate_case_id /
is_too_big / suggested_sub_cases, and does NOT let it override the `status` field (status is
whatever the frontend sends, per product decision).

Requires the following variables in a .env file (see .env.example):
  OPENAI_API_KEY   - your SiliconFlow API key
  OPENAI_BASE_URL  - https://api.siliconflow.cn/v1
  MODEL_NAME       - Qwen/Qwen2.5-7B-Instruct (default)
"""
import json
import os
import re
from typing import List, Optional, TypedDict

from dotenv import load_dotenv
from openai import AsyncOpenAI

# Automatically load the .env file from the project root at startup
load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
OPENAI_BASE_URL = os.getenv("OPENAI_BASE_URL", "https://api.siliconflow.cn/v1")
MODEL_NAME = os.getenv("MODEL_NAME", "Qwen/Qwen2.5-7B-Instruct")

_client: Optional[AsyncOpenAI] = None


class RecentCase(TypedDict):
    id: int
    title: str
    summary: str


SYSTEM_PROMPT = """You are a strict AI reviewer for software use cases.

Given the "new use case to review" and the "list of existing use cases", determine the following two things:
1. is_duplicate: whether the new use case is a duplicate of, or highly similar to, one of the existing use cases.
   - If yes, set duplicate_case_id to the id of the matching existing use case (an integer).
   - If no, duplicate_case_id must be null.
2. is_too_big: whether the new use case's scope is too large, i.e. it actually bundles multiple independent
   sub-tasks and should be split up.
   - If yes, give suggested_sub_cases as a list of suggested sub-case titles (2-5 items, short and concise).
   - If no, suggested_sub_cases must be an empty array [].

Strict requirements:
- Output only a single JSON object. Do not include any explanation, extra text, or Markdown code fences
  (such as ```json).
- The JSON fields and types must exactly match this schema:
{"is_duplicate": boolean, "duplicate_case_id": number or null, "is_too_big": boolean, "suggested_sub_cases": [string, ...]}
"""


def get_client() -> AsyncOpenAI:
    global _client
    if _client is None:
        if not OPENAI_API_KEY:
            raise RuntimeError(
                "OPENAI_API_KEY not found. Please create a .env file in the project root "
                "and set OPENAI_API_KEY=your_siliconflow_key (see .env.example)."
            )
        _client = AsyncOpenAI(api_key=OPENAI_API_KEY, base_url=OPENAI_BASE_URL)
    return _client


def _build_user_prompt(new_title: str, new_summary: str, recent_cases: List[RecentCase]) -> str:
    lines = ["Existing use cases (most recent 20, for duplicate comparison):"]
    if not recent_cases:
        lines.append("(no historical use cases yet)")
    else:
        for case in recent_cases:
            lines.append(f"- id={case['id']}, title: {case['title']}, summary: {case['summary']}")

    lines.append("")
    lines.append("New use case to review:")
    lines.append(f"title: {new_title}")
    lines.append(f"summary: {new_summary}")
    lines.append("")
    lines.append("Return only the JSON object, strictly following the schema in the system prompt.")
    return "\n".join(lines)


def _extract_json(text: str) -> dict:
    """The model may occasionally include stray whitespace, minor extra text, or Markdown
    code fences; do a best-effort extraction."""
    text = text.strip()

    fence_match = re.match(r"^```(?:json)?\s*(.*?)\s*```$", text, re.DOTALL)
    if fence_match:
        text = fence_match.group(1).strip()

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    match = re.search(r"\{.*\}", text, re.DOTALL)
    if match:
        return json.loads(match.group(0))

    raise ValueError(f"Could not parse JSON from the model's response, raw content: {text!r}")


async def review_use_case(
    new_title: str,
    new_summary: str,
    recent_cases: List[RecentCase],
) -> dict:
    """
    Calls the SiliconFlow-hosted Qwen2.5-7B-