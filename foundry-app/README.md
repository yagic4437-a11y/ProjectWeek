# Foundry Innovation Hub

An internal use-case management system: employees submit ideas through a structured
survey chatbot, which stores every session, and the Community Board lets the whole
company vote on and compare rival AI solutions for each submitted problem/idea.

## Structure

```
foundry-app/
  backend/            FastAPI + SQLAlchemy + SQLite — the Community Board API
    main.py           API routes
    database.py       ORM models (UseCase, Solution, Comment, User)
    schemas.py        Pydantic request/response models
    ai_reviewer.py     SiliconFlow (OpenAI-compatible) AI review logic
    requirements.txt
    .env.example       Copy to .env and fill in your SiliconFlow key
  frontend/
    foundry-innovation-hub-v4.jsx    React source (Community Board + Intake, EN/DE, light/dark)
    foundry-innovation-hub-preview.html  Zero-build standalone preview — just open it in a browser
chatbot/              FastAPI + SQLAlchemy + SQLite — the Intake tab's survey chatbot
  (see chatbot/README.md — this is a separate service, on its own port and its own DB)
```

The Intake tab in the frontend is powered by the `chatbot/` service, not by
`foundry-app/backend`: it runs employees through a fixed 18-question survey
(with an optional AI follow-up question via Mistral), and once a survey
finishes, the frontend reads its answers back and posts a new use case to
the Community Board (`foundry-app/backend`). The two backends are
independent — different ports, different databases — the frontend is what
ties them together.

## Running the Community Board backend

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env       # then edit .env with your real SiliconFlow key
python -m uvicorn main:app --reload
```

The API listens on `http://localhost:8000`. Key endpoints:

- `GET /api/use-cases`
- `POST /api/use-cases` — triggers the AI duplicate/scope review
- `POST /api/use-cases/{id}/upvote`
- `POST /api/use-cases/{id}/comments`

## Running the Intake chatbot backend

```bash
cd ../chatbot
python -m venv venv
source venv/bin/activate    # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # optional: add a MISTRAL_API_KEY for AI follow-up questions
uvicorn app.main:app --reload --port 8001
```

The API listens on `http://localhost:8001`. See `chatbot/README.md` for
the full endpoint reference and question-catalog customization.

## Running the frontend

With both backends running (8000 and 8001), just open
`frontend/foundry-innovation-hub-preview.html` directly in a browser — no
build step required.

To integrate `foundry-innovation-hub-v4.jsx` into a real build pipeline (Vite/Next/CRA),
drop it into your `src/` and wire up `react`, `react-dom`, and `lucide-react` as normal
dependencies — the file already contains everything needed (components, i18n strings,
API calls), no other project files are required.

## Notes for whoever picks this up next

- `status` on a use case is set by the client (defaults to `"open"`) and is **not**
  overwritten by the AI review — the review result is stored separately in
  `is_duplicate` / `duplicate_case_id` / `is_too_big` / `suggested_sub_cases`.
- `solutions` has a real table but no creation endpoint yet, so submissions from Intake
  always start with a single implicit "Proposed approach" solution slot empty on the board.
- Upvotes are not de-duplicated server-side (no auth yet) — the frontend only prevents
  double-voting client-side per browser session.
- The Governance page from earlier design iterations was removed per the final Figma
  Make layout; the FOUNDRY app only has Community Board + Intake now.
- The Intake tab's department field is free text in the survey (e.g. "Accounting"), but
  the Community Board uses a fixed department enum (Finance/Production/People/Support/
  Legal) — the frontend guesses the closest match with a keyword heuristic
  (`guessDeptFromText`) rather than asking the employee to pick from that list, so it's
  worth spot-checking the guess on a new use case's card after Intake creates it.
