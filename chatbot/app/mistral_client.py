"""Wrapper around the Mistral API.

Single purpose: decide whether ONE follow-up question should be asked about
an answer. There is NO content evaluation and NO solution proposal. Every
error is caught so the bot never gets stuck.
"""

import json

from mistralai import Mistral

from . import config

SYSTEM_PROMPT = """You support an internal company chatbot that surveys employees about problems in their day-to-day work or ideas for AI applications.

Your only task: judge whether the answer to a question is concrete enough to be analyzed later.

Rules:
- Do NOT evaluate the idea or the problem on its merits.
- Do NOT suggest a solution.
- If the answer is sufficiently concrete, do NOT ask a follow-up question.
- If the answer is too vague or incomplete, formulate EXACTLY ONE short, concrete, friendly follow-up question in English.

Respond EXCLUSIVELY with a JSON object in this format:
{"needs_followup": true/false, "followup_question": "..." or null}"""

# The client is created on first use (lazy init) so the module can be
# imported even without an API key set.
_client: Mistral | None = None


def _get_client() -> Mistral:
    global _client
    if _client is None:
        _client = Mistral(api_key=config.MISTRAL_API_KEY)
    return _client


def check_needs_followup(question_text: str, answer_text: str) -> tuple[bool, str | None]:
    """Asks the Mistral API whether a follow-up question is needed.

    Returns: (needs_followup, followup_question).
    On ANY error (timeout, API outage, invalid JSON, missing key) it
    conservatively returns (False, None) – the bot then simply continues
    with the next question.
    """
    if not config.MISTRAL_API_KEY:
        return False, None

    try:
        response = _get_client().chat.complete(
            model=config.MISTRAL_MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": f'Question: "{question_text}"\nAnswer: "{answer_text}"',
                },
            ],
            response_format={"type": "json_object"},
            temperature=0.2,
            max_tokens=200,
        )
        data = json.loads(response.choices[0].message.content)

        needs = bool(data.get("needs_followup"))
        followup = data.get("followup_question")

        if needs and isinstance(followup, str) and followup.strip():
            return True, followup.strip()
        return False, None
    except Exception:
        # Deliberately broad: the chat must never be blocked by the
        # AI follow-up check.
        return False, None
