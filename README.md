# NGO ReSource

NGO-to-NGO resource sharing platform: verified organisations can offer surplus
resources, post needs, and claim matching resources.

- `ngo-frontend/` — Next.js 16 app (App Router)
- `ngo-backend/` — FastAPI + SQLAlchemy API backed by Supabase Postgres
- `vercel.json` — deploys both as one Vercel Services project

The frontend includes an **Ask ReSource** assistant. It runs on Vercel AI
Gateway credits with no API key (OIDC), and falls back to curated FAQ answers
when no credentials are available. See `DEPLOYMENT.md` section 8.

## AI recommendations

For every open need, the platform recommends the best available resources:

1. **Rules (always on).** `ngo-backend/recommendations.py` scores each
   available resource from 0-100 using item wording, category, pickup city,
   quantity coverage and expiry pressure, and lists the reasons. Endpoints:
   `GET /needs/{id}/recommendations` and `GET /recommendations` (dashboard).
2. **AI refinement (optional).** `POST /api/ai-recommend` in the Next.js app
   sends the top of that shortlist to the AI Gateway, which orders it and writes
   a one-line reason per item. The AI can only reorder and annotate the
   shortlist, and its influence is capped at 15 score points. It uses the same
   `AI_BASE_URL`, `AI_API_KEY` and `AI_MODEL` settings as the assistant (OIDC on
   Vercel needs no key); without credentials or if the model fails, the
   rule-based ranking is shown.

The result appears on the **matches** page of each need and as
"Recommended for your open requests" on the dashboard.

## Quick start

See [`HOW TO RUN.txt`](./HOW TO RUN.txt) for local development and
[`DEPLOYMENT.md`](./DEPLOYMENT.md) for deploying to Vercel.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16, React 19, Tailwind CSS 4 |
| Backend | FastAPI, SQLAlchemy 2.1, psycopg 3 |
| Database | Supabase Postgres (SSL, pooler) |
| Auth | JWT bearer tokens + bcrypt password hashes |
| Hosting | Vercel Services (Next.js + Python) |

## Admin setup

The bootstrap administrator is created by `python -m scripts.init_db` from
`ngo-backend/`, using `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_NAME` from the
environment. See `DEPLOYMENT.md`.
