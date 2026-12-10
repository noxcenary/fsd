# NGO ReSource

NGO-to-NGO resource sharing platform: verified organisations can offer surplus
resources, post needs, and claim matching resources.

- `ngo-frontend/` — Next.js 16 app (App Router)
- `ngo-backend/` — FastAPI + SQLAlchemy API backed by Supabase Postgres
- `vercel.json` — deploys both as one Vercel Services project

The frontend includes an **Ask ReSource** assistant. It runs on Vercel AI
Gateway credits with no API key (OIDC), and falls back to curated FAQ answers
when no credentials are available. See `DEPLOYMENT.md` section 8.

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
