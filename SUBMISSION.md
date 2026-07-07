# Submission Guide — GrowEasy Assignment

**Position:** Software Developer (Full-Time)  
**Deadline:** 12 July 2026  
**Submit to:** varun@groweasy.ai

---

## Step 1: Push to GitHub

### 1.1 Create a new repository on GitHub

1. Go to [https://github.com/new](https://github.com/new)
2. Repository name: `groweasy-ai-importer` (or your preferred name)
3. Set visibility to **Public**
4. Do **not** initialize with README (we already have one)
5. Click **Create repository**

### 1.2 Push your code

Replace `YOUR_USERNAME` with your GitHub username, then run:

```bash
cd C:\groweasy-ai-importer

git remote add origin https://github.com/YOUR_USERNAME/groweasy-ai-importer.git
git branch -M main
git push -u origin main
```

If you already added a remote, use:

```bash
git push -u origin main
```

---

## Step 2: Deploy Backend (Render — Free)

### 2.1 Create Render account

1. Go to [https://render.com](https://render.com) and sign up (GitHub login works)

### 2.2 Deploy from Blueprint

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click **New +** → **Blueprint**
3. Connect your GitHub account and select the `groweasy-ai-importer` repo
4. Render will detect `render.yaml` automatically
5. Set these environment variables when prompted:

| Variable | Value |
|----------|-------|
| `OPENAI_API_KEY` | Your OpenAI API key from [platform.openai.com](https://platform.openai.com/api-keys) |
| `CORS_ORIGIN` | Your Vercel frontend URL (set after Step 3, e.g. `https://groweasy-ai-importer.vercel.app`) |

6. Click **Apply** and wait for deploy (~3–5 min)
7. Copy your backend URL, e.g. `https://groweasy-ai-importer-api.onrender.com`

### 2.3 Verify backend

Open in browser:

```
https://YOUR-BACKEND-URL.onrender.com/api/health
```

You should see: `{"status":"ok","aiConfigured":true}`

---

## Step 3: Deploy Frontend (Vercel — Free)

### 3.1 Create Vercel account

1. Go to [https://vercel.com](https://vercel.com) and sign up (GitHub login works)

### 3.2 Import project

1. Click **Add New** → **Project**
2. Import your `groweasy-ai-importer` GitHub repo
3. Configure:

| Setting | Value |
|---------|-------|
| **Root Directory** | `frontend` |
| **Framework Preset** | Next.js (auto-detected) |

4. Add environment variable:

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_API_URL` | Your Render backend URL (no trailing slash), e.g. `https://groweasy-ai-importer-api.onrender.com` |

5. Click **Deploy**
6. Copy your frontend URL, e.g. `https://groweasy-ai-importer.vercel.app`

### 3.3 Update backend CORS

Go back to Render → your backend service → **Environment**:

- Set `CORS_ORIGIN` to your Vercel URL
- Save (this triggers a redeploy)

### 3.4 Verify full app

1. Open your Vercel URL
2. Upload a CSV from `sample-data/`
3. Confirm import → check results
4. Open **History** tab → verify past import appears

---

## Step 4: Send Submission Email

**To:** varun@groweasy.ai  
**Subject:** Software Developer (Full-Time) Assignment Submission — [Your Name]

```
Hi Varun,

Please find my assignment submission below.

Position: Software Developer (Full-Time)

Hosted Application: https://YOUR-FRONTEND.vercel.app
GitHub Repository: https://github.com/YOUR_USERNAME/groweasy-ai-importer

Features implemented:
- AI-powered CSV field mapping (OpenAI + heuristic fallback)
- 4-step import flow: Upload → Preview → Confirm → Results
- Drag & drop upload with sample template
- Import history with persistent storage
- Batch processing with retry mechanism
- Docker setup and unit tests

Setup instructions are in the README.md.

Thank you for the opportunity.

Best regards,
[Your Name]
[Your Phone Number]
```

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Frontend can't reach backend | Check `NEXT_PUBLIC_API_URL` on Vercel matches Render URL exactly |
| CORS error in browser | Set `CORS_ORIGIN` on Render to your exact Vercel URL (no trailing slash) |
| Render cold start slow | Free tier sleeps after 15 min inactivity; first request takes ~30s |
| History resets on Render | Ensure `HISTORY_DATA_DIR=/var/data` and disk is mounted (see `render.yaml`) |
| AI not working | Add valid `OPENAI_API_KEY` on Render; heuristic fallback works without it |

---

## Quick Checklist

- [ ] Code pushed to public GitHub repo
- [ ] Backend deployed and `/api/health` returns OK
- [ ] Frontend deployed with `NEXT_PUBLIC_API_URL` set
- [ ] CORS updated on backend with Vercel URL
- [ ] Tested full import flow on live URL
- [ ] History tab works on live URL
- [ ] Email sent to varun@groweasy.ai with both URLs