# Foundry Innovation Hub

An internal use-case management system: employees submit ideas through an AI chatbot,
a SiliconFlow-hosted LLM (Qwen2.5-7B-Instruct) reviews each submission for duplicates
and oversized scope, and everything is persisted to SQLite. A React frontend (Community
Board + Intake chatbot) reads and writes to the backend over a small REST API.

## Structure

```
foundry-app/
  backend/            FastAPI + SQLAlchemy + SQLite
    main.py           API routes
    database.py       ORM models (UseCase, Solution, Comment, User)
    schemas.py        Pydantic request/response models
    ai_reviewer.py     SiliconFlow (OpenAI-compatible) AI review logic
    requirements.txt
    .env.example       Copy to .env and fill in your SiliconFlow key
  frontend/
    foundry-innovation-hub-v4.jsx    React source (Community Board + Intake, EN/DE, light/dark)
    foundry-innovation-hub-preview.html  Zero-build standalone preview — just open it in a browser
```

## Running the backend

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

## Running the frontend

No build step required — just open `frontend/foundry-innovation-hub-preview.html` directly
in a browser while the backend is running on `localhost:8000`.

To integrate `foundry-innovation-hub-v4.jsx` into a real build pipeline (Vite/Next/CRA),
drop it into your `src/` and wire up `react`, `react-dom`, and `lucide-react` as normal
dependencies — the file already contains everything needed (components, i18n strings,
API calls), no other project files are required.

## Notes for whoever picks this up next

- `status` on a use case is set by the client (defaults to `"open"`) and is **not**
  overwritten by the AI review — the review result is stored separately in
  `is_duplicate` / `duplicate_case_id` / `is_too_big` / `suggested_sub_cases`.
- `solutions` has a real table but no creation endpoint yet, so it's always empty for
  use cases submitted through the current Intake flow.
- Upvotes are not de-duplicated server-side (no auth yet) — the frontend only prevents
  double-voting client-side per browser session.
- The Governance page from earlier design iterations was removed per the final Figma
  Make layout; the FOUNDRY app only has Community Board + Intake now.
