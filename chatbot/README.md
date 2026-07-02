# Internal Survey Chatbot

A chatbot that surveys employees specifically about **problems in their
day-to-day work** or **ideas for AI applications** and stores the answers
in a structured way in a SQLite database.

**Important – scope:** The bot does not evaluate anything, does not suggest
solutions, and does not perform any feasibility checks. It exclusively
collects information for a later, separate analysis step. The Mistral AI is
used for one single decision only: whether **one** clarifying follow-up
question should be asked about a vague answer.

## Tech stack

- Python 3.11+, FastAPI + uvicorn
- SQLAlchemy + SQLite (`chatbot.db` in the project directory)
- Mistral AI (La Plateforme, EU-hosted), default model `mistral-small-latest`

## Setup

```bash
cd chatbot
python3.11 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# open .env and enter your MISTRAL_API_KEY
```

The bot works even without a valid `MISTRAL_API_KEY` – it simply won't ask
any follow-up questions in that case.

## Start

```bash
uvicorn app.main:app --reload --port 8001
```

The API then runs at `http://127.0.0.1:8001` (interactive docs at
`http://127.0.0.1:8001/docs`). Port 8001 (rather than the default 8000) is
used so this service can run alongside the Foundry Innovation Hub backend
(`foundry-app/backend`, which listens on 8000) — the Intake tab in the
frontend talks to both at once. CORS is wide open so the frontend can call
this service directly from the browser regardless of origin/port.

## Chat UI

A simple web UI is available at `http://localhost:8000/`: opening the page
automatically starts a new survey, and answers are shown directly in the
browser as a chat history. The "End conversation" button calls
`POST /chat/end` and saves the collected input as a JSON file (see below);
afterwards the input field and buttons are disabled.

## Usage (curl examples)

Start a new survey:

```bash
curl -X POST http://127.0.0.1:8001/chat/start
```

Response (example):

```json
{
  "message": "Hello! ... Which department do you work in?",
  "session_id": "3f2a1c9e-...",
  "finished": false
}
```

Send answers (use the `session_id` from the start response):

```bash
curl -X POST http://127.0.0.1:8001/chat/message \
  -H "Content-Type: application/json" \
  -d '{"session_id": "3f2a1c9e-...", "answer": "Accounting"}'
```

End a conversation and save it as a JSON file (also works before all
questions are answered):

```bash
curl -X POST http://127.0.0.1:8001/chat/end \
  -H "Content-Type: application/json" \
  -d '{"session_id": "3f2a1c9e-..."}'
```

Response:

```json
{
  "message": "Your input has been saved.",
  "session_id": "3f2a1c9e-...",
  "finished": true
}
```

An unknown `session_id` returns HTTP 404.

Health check:

```bash
curl http://127.0.0.1:8001/health
```

Get the structured, non-followup answers collected so far for a session
(used by the frontend to auto-create a Community Board use case once a
survey finishes or is ended):

```bash
curl http://127.0.0.1:8001/chat/<session_id>/answers
```

Response:

```json
{
  "session_id": "3f2a1c9e-...",
  "status": "completed",
  "category": "Problem",
  "department": "Accounting",
  "answers": {
    "category": "Problem",
    "title": "Manual invoice re-keying",
    "description_problem": "...",
    "goal": "...",
    "department": "Accounting",
    "...": "..."
  }
}
```

An unknown `session_id` returns HTTP 404.

## Community Board integration

The Foundry Innovation Hub's Intake tab talks to this service directly:

1. Opening the Intake tab calls `POST /chat/start` and renders the survey
   as a chat.
2. Each answer goes through `POST /chat/message`; choice questions (e.g.
   "Problem" vs "Idea") are shown as clickable quick-reply chips, parsed
   from the `"(Please answer with: ...)"` suffix in the question text.
3. When a session finishes (`finished: true` from `/chat/message`, or via
   the "End conversation" button which calls `POST /chat/end`), the
   frontend calls `GET /chat/{session_id}/answers` and maps the result
   onto a use case (`title`, guessed `dept`, and a `summary` built from
   the problem/idea description plus goal, frequency, tools and data
   fields), then posts it to the Foundry backend's `POST /api/use-cases`.

This service has no knowledge of the Community Board itself — that
mapping lives entirely in the frontend (`frontend/foundry-innovation-hub-v4.jsx`,
the `Intake` component), so this chatbot stays a clean, reusable survey
tool that any consumer can use just for its own sake.


## JSON files in `sessions/`

Every finished conversation is written as a JSON file to the `sessions/`
directory in the project root (created automatically). This happens in two
cases, both via the shared helper in [app/export.py](app/export.py):

- the conversation finishes naturally (all questions answered) –
  `status: "completed"`,
- the user clicks "End conversation" / calls `POST /chat/end` –
  `status: "ended"` (or `"completed"` if it had already finished).

The filename is `session_<session_id>.json`, where `session_id` is the UUID
that also appears inside the file. Structure:

```json
{
  "session_id": "3f2a1c9e-...",
  "status": "ended",
  "category": "Problem",
  "department": "Accounting",
  "started_at": "2026-07-02T09:15:00+00:00",
  "ended_at": "2026-07-02T09:22:31+00:00",
  "answers": [
    {
      "question_id": "category",
      "question_text": "First — are you bringing a problem ...",
      "answer": "Problem",
      "is_followup": false
    }
  ],
  "transcript": [
    { "role": "bot", "text": "Hello! I collect information about ..." },
    { "role": "bot", "text": "First — are you bringing a problem ..." },
    { "role": "user", "text": "Problem" }
  ]
}
```

- `answers` contains all stored answers in order, including AI follow-up
  answers (`is_followup: true`).
- `transcript` is a readable log: the opening message as the first bot turn,
  then bot question / user answer alternating in the order they occurred,
  with follow-up questions in their correct position.
- `category` and `department` are `null` if those questions were not
  answered before the conversation ended.

## Export of completed sessions

```bash
python -m scripts.export_sessions --output export.json
# only sessions completed since a given date:
python -m scripts.export_sessions --since 2026-07-01 --output export_july.json
```

The JSON file contains, per session, the base data (department, role,
category, timestamps) and all answers including a flag for follow-up
answers (`is_followup`). It is the input for the separate analysis step.

## Customizing the question catalog

The questions live in [app/questions.yaml](app/questions.yaml) and are always
asked in the order defined there. Per question:

| Field | Meaning |
|---|---|
| `id` | unique identifier (stored in the DB and in the export) |
| `text` | question text shown to employees |
| `type` | `open` (free text) or `choice` (with `options`) |
| `required` | `true` = must not be answered with an empty string |
| `needs_followup` | `true` = the AI may ask up to `MAX_FOLLOWUPS_PER_QUESTION` follow-up questions |
| `ask_if` | optional condition `"<question_id> == <value>"`: the question is only asked if the answer to `<question_id>` equals `<value>`, otherwise it is skipped silently (several consecutive skips are possible) |

Restart the server after making changes (the catalog is cached at startup).
Note: The IDs `category` and `department` are additionally stored on the
session (DB fields `kategorie` / `abteilung`) and should not be renamed.

## Data protection notes

- **No real names, no employee IDs:** Only department and role are
  deliberately collected. The question texts explicitly ask not to mention
  any names. Free-text answers may nevertheless contain personal data –
  the invitation to the survey should point this out.
- **EU hosting:** The Mistral API (La Plateforme) is operated in the EU.
  Before productive use, conclude a **data processing agreement (DPA)**
  with Mistral and review which data (question + answer) is transmitted to
  the API.
- **Retention periods:** Define a deletion deadline for the SQLite database
  and the export files (e.g. deletion after the analysis is completed) and
  implement it technically.
- **AI disclosure requirement:** The greeting points out that this is an
  AI-powered bot. Do not remove this notice
  (EU AI Act / transparency obligation).
- **Co-determination:** Involve the **works council** and the **data
  protection officer** before rollout (employee surveys + AI use are
  generally subject to co-determination; a data protection impact
  assessment may be required).
