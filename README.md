# GrowEasy AI-Powered CSV Importer

An intelligent CSV importer that maps arbitrary CSV formats (Facebook leads, Google Ads, Excel exports, real estate CRMs, etc.) into standardized GrowEasy CRM fields using AI.

**Position:** Software Developer (Full-Time)

## Features

- **4-step import flow:** Upload → Preview → Confirm → Results
- **Drag & drop** and file picker upload
- **Client-side CSV preview** with sticky headers, horizontal/vertical scrolling
- **AI-powered field mapping** via OpenAI (with heuristic fallback)
- **Batch processing** with retry mechanism
- **Skipped record tracking** (records without email or mobile)
- **Import history** — review past imports anytime with full record details
- **Responsive, modern UI** inspired by GrowEasy

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, TypeScript, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| AI | OpenAI GPT-4o-mini (configurable) |
| CSV Parsing | Papa Parse (frontend), csv-parse (backend) |

## Project Structure

```
groweasy-ai-importer/
├── frontend/          # Next.js web application
├── backend/           # Express API server
├── sample-data/       # Test CSV files (various formats)
├── docker-compose.yml # Docker orchestration
└── README.md
```

## Prerequisites

- Node.js 20+
- npm
- OpenAI API key (optional — heuristic fallback available for demo)

## Quick Start

### 1. Backend

```bash
cd backend
cp .env.example .env
# Add your OPENAI_API_KEY to .env
npm install
npm run dev
```

Backend runs at `http://localhost:4000`

### 2. Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`

### 3. Test with Sample Data

Upload any file from `sample-data/`:
- `facebook_leads.csv` — Facebook lead export format
- `google_ads_export.csv` — Google Ads export format
- `real_estate_crm.csv` — Real estate CRM with alternate column names

## API Endpoints

### `GET /api/health`
Health check. Returns `{ status, aiConfigured }`.

### `POST /api/import`
Accepts a CSV file (`multipart/form-data`, field: `file`). Saves the result to import history.

Returns:
```json
{
  "success": true,
  "historyId": "uuid",
  "fileName": "leads.csv",
  "createdAt": "2026-07-07T10:00:00.000Z",
  "imported": [...],
  "skipped": [...],
  "totalImported": 5,
  "totalSkipped": 1,
  "totalProcessed": 6
}
```

### `GET /api/history`
Returns a list of past imports (summary only).

### `GET /api/history/:id`
Returns full details for a single import, including all imported and skipped records.

### `DELETE /api/history/:id`
Deletes an import from history.

## CRM Fields Extracted

| Field | Description |
|-------|-------------|
| `created_at` | Lead creation date |
| `name` | Lead name |
| `email` | Primary email |
| `country_code` | Country code (e.g. +91) |
| `mobile_without_country_code` | Mobile number |
| `company` | Company name |
| `city`, `state`, `country` | Location |
| `lead_owner` | Lead owner |
| `crm_status` | GOOD_LEAD_FOLLOW_UP, DID_NOT_CONNECT, BAD_LEAD, SALE_DONE |
| `crm_note` | Notes, extra contacts |
| `data_source` | leads_on_demand, meridian_tower, etc. |
| `possession_time` | Property possession time |
| `description` | Additional description |

## Environment Variables

### Backend (`backend/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 4000 | Server port |
| `OPENAI_API_KEY` | — | OpenAI API key |
| `OPENAI_MODEL` | gpt-4o-mini | Model to use |
| `BATCH_SIZE` | 15 | Records per AI batch |
| `MAX_RETRIES` | 3 | Retry attempts per batch |
| `CORS_ORIGIN` | http://localhost:3000 | Allowed origins |

### Frontend (`frontend/.env.local`)

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | http://localhost:4000 | Backend API URL |

## Docker

```bash
# Set OPENAI_API_KEY in backend/.env first
docker-compose up --build
```

## Running Tests

```bash
cd backend
npm test
```

## Deployment

### Backend (Railway / Render)
1. Deploy `backend/` directory
2. Set environment variables
3. Start command: `npm start`

### Frontend (Vercel)
1. Deploy `frontend/` directory
2. Set `NEXT_PUBLIC_API_URL` to your backend URL

## Submission

- **Email:** varun@groweasy.ai
- **Include:** Hosted URL, GitHub repo, position (Full-Time)
- **Deadline:** 12 July 2026