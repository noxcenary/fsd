# Deploying on Vercel

This repository deploys as **one Vercel project** using
[Vercel Services](https://vercel.com/docs/services):

| Service    | Folder          | Framework | Public? |
| ---------- | --------------- | --------- | ------- |
| `frontend` | `ngo-frontend/` | Next.js   | Yes     |
| `backend`  | `ngo-backend/`  | FastAPI   | No (private) |

The root [`vercel.json`](./vercel.json) wires them together:

- every public request goes to the Next.js frontend;
- the frontend gets a `BACKEND_URL` service binding;
- `ngo-frontend/app/api/[...path]/route.js` proxies `/api/*` to FastAPI over
  that private binding, so the browser never talks to Python directly and CORS
  is not involved.

## 1. Prerequisites

- A Supabase/Postgres database with the schema from `ngo-backend/schema.sql`
  applied. This repo's database is already initialised.
- The repository pushed to GitHub (or deploy with the Vercel CLI).
- Vercel CLI 62+ if deploying from the terminal (`npm i -g vercel`).

## 2. Import the project

1. In Vercel, **Add New → Project** and import this repository.
2. Keep **Root Directory** at the repository root (`./`). Do **not** point it
   at `ngo-frontend/` or `ngo-backend/`.
3. Vercel should select the **Services** framework (you can also run
   `vercel project update --framework services`).
4. Deploy.

## 3. Environment variables

Add these in **Project Settings → Environment Variables** for Production,
Preview and Development:

| Variable       | Required | Value |
| -------------- | -------- | ----- |
| `DATABASE_URL` | Yes      | Supabase Postgres connection string (URL-encoded password) |
| `JWT_SECRET`   | Yes      | 32+ random characters used to sign login tokens |
| `CORS_ORIGINS` | No       | Comma-separated extra origins, e.g. `http://localhost:3000` |
| `DB_POOL_SIZE` | No       | Connections per function instance (default `2`) |
| `ADMIN_EMAIL`  | Setup only | Email for the bootstrap admin account |
| `ADMIN_PASSWORD` | Setup only | Password for the bootstrap admin account |
| `ADMIN_NAME`   | No       | Display name for the bootstrap admin |

Do **not** set `NEXT_PUBLIC_API_URL` on Vercel. Leaving it unset makes the
browser use the same-origin `/api` bridge. It is only used for local
development against `uvicorn`.

Never commit `.env` files. `ngo-backend/.env` is already ignored.

### Supabase notes

- Use the **session pooler** host (`...pooler.supabase.com:5432`) that Supabase
  shows for IPv4/connection pooling. The app adds `sslmode=require`
  automatically for remote hosts.
- The pooler password must be URL-encoded (`@` → `%40`, `%` → `%25`).
- For lower latency, deploy the project in the same region as the database
  (this database is in `ap-northeast-1`).

## 4. Initialise the database

The schema is idempotent. From `ngo-backend/`:

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env             # then fill in DATABASE_URL and JWT_SECRET
python -m scripts.init_db        # create tables, indexes and the admin account
```

`init_db` reads `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`. If the account
already exists it leaves it alone; pass `--reset-admin` to reset its password.

For a fresh Vercel project with an empty database, run the same command locally
against that database before inviting users, or add `ADMIN_*` to the project
environment and run it from a machine that can reach Supabase.

## 5. Verify the deployment

```bash
curl https://<your-project>.vercel.app/api/health
# {"status":"ok","database":"connected"}
```

Then open the site, log in, and check the flows: register → upload documents →
admin approves → offer a resource → post a request → view matches → claim.

### Alternative: two separate Vercel projects

If Services is unavailable on your account, deploy the folders separately:

1. **Backend project** — Root Directory `ngo-backend/`, framework FastAPI,
   entrypoint `main:app`. Add `DATABASE_URL`, `JWT_SECRET` and
   `CORS_ORIGINS=https://<frontend-domain>`.
2. **Frontend project** — Root Directory `ngo-frontend/`, framework Next.js.
   Add `NEXT_PUBLIC_API_URL=https://<backend-domain>` at build time.

The code supports both layouts: the bridge is simply unused when
`NEXT_PUBLIC_API_URL` is set.

## 6. Local development

### Option A — run both services with Vercel

```bash
npm i -g vercel
vercel link
vercel dev
```

`vercel dev` starts Next.js and FastAPI together and injects `BACKEND_URL`.
Environment variables come from the Vercel project (pull them with
`vercel env pull .env.local` at the root if needed).

### Option B — run the two servers separately

Backend:

```bash
cd ngo-backend
source .venv/bin/activate
uvicorn main:app --reload --port 8000
```

Frontend:

```bash
cd ngo-frontend
npm install
npm run dev
```

`ngo-frontend/.env.local` must contain
`NEXT_PUBLIC_API_URL=http://localhost:8000` for this mode. The backend already
allows `http://localhost:3000` through CORS.

## 7. Security checklist before going live

- Rotate the database password and `JWT_SECRET` if they have ever been shared
  in chat, screenshots or commits.
- Keep Supabase RLS enabled (the schema does this) and never expose the
  service-role key to the browser.
- Do not expose the Python service publicly; it is intentionally private
  behind the service binding.
- Set a strong `ADMIN_PASSWORD`; the app currently has no password reset flow.

## 8. Optional: Ask ReSource assistant

The floating chat widget posts to `ngo-frontend/app/api/chat/route.js`. Every
key stays server-side — never prefix these with `NEXT_PUBLIC_`.

| Variable      | Required | Value |
| ------------- | -------- | ----- |
| `AI_MODEL`    | No       | Gateway model id (default `nvidia/nemotron-3.5-lightning-free`) |
| `AI_BASE_URL` | No       | OpenAI-compatible base URL (default `https://ai-gateway.vercel.sh/v1`) |
| `AI_API_KEY`  | No       | Only for non-Vercel hosting or local model replies |

**On Vercel no key is needed.** The route reads the project's
`x-vercel-oidc-token` header and sends it to the AI Gateway as the bearer
credential, which uses your team's free AI Gateway credits and free-tier
models. Leave `AI_API_KEY` unset in the project so OIDC is used.

Locally, `AI_API_KEY` is empty by default and the widget answers from the
curated FAQ in `ngo-frontend/lib/faq.js`. Paste a free AI Gateway key from the
Vercel dashboard into `ngo-frontend/.env.local` to get live model replies in
development.

The route also falls back to those FAQ answers whenever the Gateway returns a
rate limit or an error, so the widget never shows a dead end. Requests are
capped at 20 messages per 10 minutes per IP, in memory per function instance.
