# SportOracle AI — Sports Prediction Agent

AI-powered sports prediction chatbot built on **Google Vertex AI** with **Gemini 2.5 Pro** and the **Agent Development Kit (ADK)**. Ask about any sport, any league — the agent searches the web in real-time, analyzes hundreds of sources, and delivers data-driven match predictions.

## Architecture

```
┌─────────────────────┐     SSE Stream     ┌──────────────────────┐
│   Next.js Frontend  │ ◄──────────────── │   FastAPI Backend     │
│   (Tailwind CSS)    │ ──── POST /chat ──►│   (ADK Agent Runner)  │
└─────────────────────┘                    └──────────┬───────────┘
                                                      │
                                           ┌──────────▼───────────┐
                                           │  Google ADK Agent     │
                                           │  (Gemini 2.5 Pro)     │
                                           ├───────────────────────┤
                                           │ Tools:                │
                                           │  • Google Search      │
                                           │  • ESPN Scores API    │
                                           │  • Odds API           │
                                           │  • Format Game Cards  │
                                           │  • Format Prediction  │
                                           └───────────────────────┘
```

## Prerequisites

- **Python 3.10+** and **Node.js 18+**
- **Google Cloud CLI** (`gcloud`) authenticated
- GCP project with **Vertex AI API** enabled

## Quick Start

### 1. Backend Setup

```bash
cd backend
python -m venv .venv

# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```

Configure `backend/sports_predictor/.env`:
```env
GOOGLE_GENAI_USE_VERTEXAI=TRUE
GOOGLE_CLOUD_PROJECT=sportspredictor-ai
GOOGLE_CLOUD_LOCATION=global
```

Authenticate with GCP:
```bash
gcloud auth application-default login
gcloud auth application-default set-quota-project sportspredictor-ai
```

Start the backend:
```bash
cd backend
python server.py
# Runs on http://localhost:8000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

### 3. Use the App

Open http://localhost:3000 and start chatting. Try:
- "What Premier League games are this weekend?"
- "Analyze Manchester City vs Arsenal"
- "Who will win the NBA Finals?"
- "Upcoming UFC fights"

## GCP Project

- **Project ID**: `sportspredictor-ai`
- **APIs Enabled**: Vertex AI (aiplatform.googleapis.com)
- **Model**: Gemini 3.1 Pro (Preview) with Google Search grounding

## Tech Stack

| Layer | Technology |
|-------|-----------|
| AI Model | Gemini 3.1 Pro (Preview) on Vertex AI |
| Agent Framework | Google ADK (Agent Development Kit) |
| Grounding | Google Search (real-time web data) |
| Backend | Python, FastAPI, SSE streaming |
| Frontend | Next.js 15, React 19, Tailwind CSS v4 |
| Icons | Lucide React |

## Optional: Odds API

Sign up for a free API key at [odds-api.io](https://odds-api.io) and add to the backend `.env`:
```env
ODDS_API_KEY=your_key_here
```
