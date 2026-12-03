# RankRise AI — Deployment Guide

Recommended hosting split:
- **Backend (`server/`):** [Render](https://render.com) (configured via `render.yaml`) — supports persistent Node.js processes, `SIGTERM` graceful shutdown, `/api/health` checks, and `10mb` request bodies without serverless cold-start timeouts during long Groq LLM calls.
- **Frontend (`client/`):** [Vercel](https://vercel.com) (configured via `vercel.json` and `client/vercel.json`) — global CDN, automatic Vite builds, and SPA fallback rewrites to `/index.html`.
- **Database & Auth:** [Supabase](https://supabase.com) (schema in `SUPABASE_SETUP.sql`).

---

## 1. Supabase Setup

1. Create a new project in [Supabase Dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor → New Query**, paste the contents of `SUPABASE_SETUP.sql`, and click **Run**.
3. Go to **Project Settings → API** and note:
   - **Project URL** (`SUPABASE_URL` / `VITE_SUPABASE_URL`)
   - **`anon` `public` key** (`VITE_SUPABASE_ANON_KEY` — client only)
   - **`service_role` key** (`SUPABASE_KEY` — server only, **never expose in `client/`**)
4. Enable **Google OAuth** (optional if using Google sign-in):
   - Go to **Authentication → Providers → Google**, toggle it on, and add your Google OAuth Client ID & Secret from Google Cloud Console.
   - Go to **Authentication → URL Configuration**:
     - Set **Site URL** to your production frontend URL (e.g. `https://your-app.vercel.app`) or `http://localhost:3000` during local dev.
     - Add **Redirect URLs**:
       - `http://localhost:3000/auth/callback`
       - `https://your-app.vercel.app/auth/callback`

---

## 2. Backend Deployment (Render)

1. Push this repository to GitHub (verify `.env` files are ignored via `git status`).
2. In Render Dashboard, click **New + → Blueprint** (or **Web Service**) and connect your GitHub repo.
   - If creating manually: **Root Directory** = `server`, **Build Command** = `npm install`, **Start Command** = `npm start`, **Health Check Path** = `/api/health`.
3. Configure the environment variables below, then deploy and copy your Render URL (e.g. `https://rankrise-ai-api.onrender.com`).

### Backend Environment Variables (`server/`)

| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | Yes | Set to `production` |
| `PORT` | Yes | `10000` on Render (`5000` locally) |
| `JWT_SECRET` | Yes | Long random string for JWT signing/verification |
| `SUPABASE_URL` | Yes | Supabase Project URL |
| `SUPABASE_KEY` | Yes | Supabase `service_role` key |
| `GROQ_API_KEY` | Yes | Groq API key from console.groq.com |
| `GROQ_MODEL` | No | Primary LLM model (default `openai/gpt-oss-120b`) |
| `GROQ_VISION_MODEL` | No | Vision OCR model (default `llama-3.2-11b-vision-preview`) |
| `CLIENT_URL` | Yes | Comma-separated allowed frontend origins (e.g. `https://your-app.vercel.app`) |
| `SMTP_HOST` | No | SMTP host (default `smtp.gmail.com`) |
| `SMTP_PORT` | No | SMTP port (default `587`) |
| `SMTP_SECURE` | No | `true` for port 465, `false` for 587 |
| `SMTP_USER` | No | SMTP username (blank disables email sending) |
| `SMTP_PASS` | No | SMTP password / app password |

---

## 3. Frontend Deployment (Vercel)

1. In Vercel Dashboard, click **Add New → Project** and import your GitHub repo.
2. Either leave Root Directory as `.` (uses root `vercel.json`) or set **Root Directory** to `client` (uses `client/vercel.json`).
3. Set the frontend environment variables below and deploy.

### Frontend Environment Variables (`client/`)

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | Yes | Your deployed Render backend URL (no trailing slash) |
| `VITE_SUPABASE_URL` | Yes | Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | Yes | Supabase `anon` public key |

4. **Post-Deploy Sync:**
   - Copy your live Vercel URL (e.g. `https://rankrise-ai.vercel.app`).
   - Update `CLIENT_URL` on Render to that Vercel URL and trigger a redeploy.
   - Add `https://rankrise-ai.vercel.app/auth/callback` to Supabase **Authentication → URL Configuration**.

---

## 4. Troubleshooting

- **CORS errors in browser console:** Ensure `CLIENT_URL` on Render matches the exact frontend origin (`https://...` with no trailing slash). Comma-separate multiple origins if needed.
- **404 on browser refresh (e.g. refreshing `/dashboard`):** Verify `vercel.json` rewrites (`/(.*) -> /index.html`) are active on Vercel.
- **Server exits immediately on boot:** Check Render logs for `[RankRise Server] Missing required environment variable(s)` — `SUPABASE_URL`, `SUPABASE_KEY`, `JWT_SECRET`, `GROQ_API_KEY`, and `CLIENT_URL` are mandatory when `NODE_ENV=production`.
- **429 Too Many Requests:** Auth endpoints allow 25 requests / 15 min per IP; AI/chat endpoints allow 45 requests / 15 min per IP.
- **Image OCR fails:** Ensure `GROQ_VISION_MODEL` is set to a vision-capable model enabled on your Groq account; PDF and `.txt` note uploads do not require a vision model.
