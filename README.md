# UdyamSakhi

**From Skills to Startups. From Ideas to Independence.**

UdyamSakhi is an AI-powered entrepreneurship companion built to help women transform their existing skills, interests, and available resources into practical, profitable businesses — with multilingual guidance in **English**, **Hindi (हिंदी)**, and **Marathi (मराठी)**.

## Tech Stack

- **Frontend:** React, Vite, TypeScript, Tailwind CSS, shadcn/ui-style components, Lucide React, Framer Motion, React Router, Axios, React Hook Form, Zod, Recharts, Three.js (lightweight 3D hero visual)
- **Backend:** Python, FastAPI, SQLAlchemy, SQLite, Pydantic
- **AI Layer:** Modular Google Gemini API integration (`backend/app/services/ai_service.py`) with curated multilingual fallback so every feature works smoothly during demos even without an API key.

## Project Structure

```text
UdyamSakhi/
├── frontend/
│   └── src/
│       ├── assets/
│       ├── components/   # ui/, three/, layout/, shared components
│       ├── context/      # AppContext (profile, language, active business)
│       ├── hooks/
│       ├── layouts/      # PublicLayout, AppLayout
│       ├── pages/        # All 12 application routes
│       ├── services/     # Axios API client & typed service calls
│       ├── styles/
│       ├── types/
│       └── utils/        # Translations (EN/HI/MR), formatting, helpers
├── backend/
│   └── app/
│       ├── api/          # FastAPI routes
│       ├── core/         # Environment config
│       ├── database/     # SQLAlchemy engine & session
│       ├── models/       # ORM database models
│       ├── schemas/      # Pydantic validation schemas
│       ├── services/     # Gemini AI service & curated seed data
│       └── main.py       # App entrypoint
├── .env.example
├── frontend/.env.example
├── requirements.txt
└── package.json
```

## Quick Start

### 1. Environment Variables
Copy `.env.example` to `.env` (optional: add `GEMINI_API_KEY` for live Gemini responses) and `frontend/.env.example` to `frontend/.env`.

### 2. Start the Backend
```powershell
pip install -r requirements.txt
uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```
API docs: `http://127.0.0.1:8000/docs`

### 3. Start the Frontend
```powershell
cd frontend
npm install
npm run dev
```
App URL: `http://localhost:5173`

## Key Routes

- `/` — Landing page with interactive 3D hero illustration
- `/onboarding` — Multilingual entrepreneur profile onboarding
- `/dashboard` — Personalized command center & KPI overview
- `/discover` — AI Business Idea Discovery
- `/business-simulator` — Investment, profit & break-even simulator with Recharts
- `/roadmap` — Interactive 90-day launch roadmap
- `/brand-studio` — Business name, tagline, palette & identity studio
- `/marketing-studio` — Multilingual campaign content generator
- `/mentor` — Continuous multilingual AI mentor chat
- `/growth` — Revenue, expenses & orders tracker
- `/schemes` — Curated government schemes & funding finder
- `/settings` — Profile, language & workspace preferences
