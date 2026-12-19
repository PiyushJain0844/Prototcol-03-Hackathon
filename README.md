# UdyamSakhi

**From Skills to Startups. From Ideas to Independence.**

> An AI-powered, multilingual entrepreneurship companion helping women across India transform everyday skills, interests, and available resources into practical, financially sound businesses.

---

## 1. Project Introduction

**UdyamSakhi** is a full-stack hackathon prototype designed as a calm, accessible, end-to-end startup studio for women entrepreneurs. It supports **English**, **Hindi (हिंदी)**, and **Marathi (मराठी)** across discovery, financial planning, launch execution, branding, marketing, conversational mentoring, voice assistance, and growth tracking.

## 2. Problem Statement

Millions of skilled women in India possess valuable capabilities in tailoring, embroidery, cooking, baking, handicrafts, wellness, teaching, and digital services — yet struggle to turn those talents into sustainable businesses due to:

- Unclear path from everyday skills to viable, local-market business ideas
- Fear of financial loss from guessing costs, pricing, and break-even timelines
- Lack of accessible branding, marketing copy, and structured launch plans
- Language barriers and complex business jargon
- Fragmented information about government entrepreneurship schemes

## 3. Proposed Solution

UdyamSakhi connects every stage of launching a small business into one guided, multilingual workflow:

1. **Discover** realistic business ideas matched to skills, experience, budget, hours, and location.
2. **Simulate** startup costs, unit pricing, What-If scenarios, and break-even math before investing.
3. **Execute** a personalized 30-day, 6-phase launch roadmap with saved progress.
4. **Build** a cohesive brand identity (names, taglines, color palettes, detailed text logo concepts).
5. **Promote** with ready-to-edit WhatsApp, Instagram, and Facebook copy in EN/HI/MR.
6. **Grow** with a contextual Sakhi AI Mentor (plus Web Speech voice support), actual order/expense tracking, and transparent government scheme discovery.

## 4. Key Features

- **Interactive 3D Landing Page** — Lightweight Three.js hero illustration with pointer parallax, reduced-motion support, and WebGL fallback.
- **Founder Onboarding** — React Hook Form + Zod validation collecting skills, interests, budget, location, preferred language, and preferences.
- **AI Skill-to-Business Opportunity Engine** — 7-cluster skill intelligence graph, 14-field opportunity cards, transparent weighted feasibility scores (with indicative disclaimers), side-by-side comparison modal, and save/bookmark support.
- **Business Simulator & Financial Intelligence** — Editable Startup Cost Calculator, Product Pricing Calculator (gross margin & markup math), interactive What-If sliders, Conservative/Moderate/Optimistic hypothetical scenarios, exact Break-Even analysis (zero/negative contribution safe), and Recharts visualizations.
- **30-Day Launch Roadmap** — 6 launch phases (`Days 1–5` through `Days 26–30`), 12 practical tasks, progress tracking, filters, and SQLite persistence.
- **AI Brand Studio** — Separate Naming & Branding prompt templates, copy-to-clipboard buttons, color swatches, and designer-ready text logo concepts (no broken image placeholders).
- **AI Marketing Studio** — 7 content types across WhatsApp/Instagram/Facebook, 3 languages, 3 tones, 3 lengths, inline edit, save, regenerate, copy, `.txt` download, and saved history.
- **Contextual Multilingual AI Mentor & Voice Assistant** — Privacy-conscious context combining skills, budget, simulator estimates, roadmap progress, and recorded sales; Web Speech API voice-to-text & text-to-speech with graceful browser fallbacks.
- **Actual Growth Tracker & Order Management** — Customer orders, payment & fulfillment status updates, expenses, milestones, and Recharts analytics explicitly tagged as *Actual Recorded Data*.
- **Government Scheme Discovery** — Searchable directory linking directly to official `.gov.in` portals with eligibility, benefits, typical documents, and honest verification status labels.
- **Honest AI & Demo Mode** — Strict Pydantic validation, retry handling, HTTP `429` rate-limit and timeout detection, and explicit `Live Gemini AI` vs `Demo Mode (Deterministic Sample Data)` indicators.

## 5. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 6, TypeScript, Tailwind CSS 3, shadcn/ui-style components, Lucide React, Framer Motion, React Router 6, Axios, React Hook Form, Zod, Recharts, Three.js |
| **Backend** | Python 3.14, FastAPI, SQLAlchemy 2, SQLite, Pydantic 2, Uvicorn |
| **AI Integration** | Google Gemini REST API (server-side key only, modular service layer with structured JSON validation & deterministic fallback) |
| **Testing** | Pytest (backend unit, integration & 12-step E2E journey), Vitest + React Testing Library (frontend unit & component tests) |
| **Deployment Ready** | Vercel (`frontend/vercel.json`) + Render (`render.yaml`) |

## 6. Application Architecture

```mermaid
flowchart LR
    U[Woman Entrepreneur] --> FE["React + Vite SPA (Vercel)"]
    FE -->|Axios REST JSON| BE["FastAPI Backend (Render)"]
    BE --> DB[("SQLite via SQLAlchemy ORM")]
    BE --> SI["Skill Intelligence & Finance Engine"]
    BE --> AI["Modular Gemini AI Services"]
    AI -->|GEMINI_API_KEY present| G[Google Gemini API]
    AI -->|No key / Error / 429| FB[Deterministic Demo Fallback]
    FE --> WS["Web Speech API (Optional Voice)"]
```

## 7. Project Structure

```text
UdyamSakhi/
├── frontend/
│   ├── vercel.json
│   ├── vite.config.ts            # Manual chunk splitting for performance
│   ├── vitest.config.ts
│   └── src/
│       ├── assets/
│       ├── components/           # ui/, three/, ErrorBoundary, BrandElements
│       ├── context/              # AppContext (language, profile, health)
│       ├── hooks/
│       ├── layouts/              # PublicLayout, AppLayout
│       ├── pages/                # All 12 application routes
│       ├── services/             # Typed Axios API client
│       ├── styles/               # Tailwind design tokens
│       ├── tests/                # Vitest + RTL tests
│       ├── types/
│       └── utils/                # INR formatters & EN/HI/MR UI strings
├── backend/
│   ├── app/
│   │   ├── api/routes.py         # All REST API endpoints
│   │   ├── core/config.py        # Env configuration
│   │   ├── database/session.py   # SQLAlchemy engine & idempotent migrations
│   │   ├── models/entities.py    # ORM database models
│   │   ├── schemas/schemas.py    # Pydantic schemas
│   │   ├── services/
│   │   │   ├── ai_service.py
│   │   │   ├── finance_engine.py
│   │   │   ├── mentor_service.py
│   │   │   ├── opportunity_ai_service.py
│   │   │   ├── skill_intelligence.py
│   │   │   ├── studio_ai_service.py
│   │   │   └── data_seed.py
│   │   └── main.py               # FastAPI app, CORS, security headers & error handler
│   └── tests/                    # Pytest unit, integration & E2E suites
├── render.yaml
├── requirements.txt
├── .env.example
├── frontend/.env.example
└── README.md
```

## 8. Installation Instructions

### Prerequisites
- **Node.js** 18+ (tested on v24.14.0)
- **Python** 3.11+ (tested on 3.14.7)

### Install Dependencies
```powershell
# Backend
pip install -r requirements.txt

# Frontend
cd frontend
npm install
```

## 9. Environment Variables

Copy `.env.example` → `.env` (backend) and `frontend/.env.example` → `frontend/.env` (frontend).

| Variable | Location | Description |
|---|---|---|
| `DATABASE_URL` | Backend `.env` | Defaults to `sqlite:///./udyamsakhi.db` |
| `CORS_ORIGINS` | Backend `.env` | Comma-separated allowed frontend origins |
| `GEMINI_API_KEY` | Backend `.env` | Optional Google Gemini key (never exposed to frontend) |
| `GEMINI_MODEL` | Backend `.env` | Defaults to `gemini-2.0-flash` |
| `VITE_API_BASE_URL` | Frontend `.env` | API base URL (e.g., `http://127.0.0.1:8000/api`) |

## 10. Frontend Startup Commands

```powershell
cd frontend
npm run dev       # Development server at http://127.0.0.1:5173
npm run build     # TypeScript check + optimized production build
npm test          # Run Vitest + React Testing Library suite
```

## 11. Backend Startup Commands

```powershell
# From repository root
uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000

# Run full pytest suite
pytest backend/tests/ -v
```

Interactive OpenAPI docs: `http://127.0.0.1:8000/docs`

## 12. API Documentation

| Group | Endpoints |
|---|---|
| **System** | `GET /`, `GET /api/health` |
| **Profile & Dashboard** | `GET/POST/PUT /api/profile`, `GET /api/dashboard` |
| **Opportunities** | `POST /api/opportunities/generate`, `POST /api/opportunities/compare`, `GET /api/opportunities`, `GET /api/opportunities/{id}`, `PATCH /api/opportunities/{id}/save`, `DELETE /api/opportunities/{id}` |
| **Finance & Simulator** | `POST /api/finance/startup-cost`, `POST /api/finance/pricing`, `POST /api/finance/simulate`, `POST /api/finance/break-even`, `GET /api/finance/scenarios`, `DELETE /api/finance/scenarios/{id}` |
| **30-Day Roadmap** | `POST /api/roadmap/generate`, `GET /api/roadmap/plans`, `GET /api/roadmap/{plan_id}`, `PATCH /api/roadmap/tasks/{task_id}` |
| **Brand Studio** | `POST /api/brand/generate`, `GET /api/brand` |
| **Marketing Studio** | `POST /api/marketing/generate`, `GET /api/marketing/history`, `PATCH /api/marketing/{id}`, `DELETE /api/marketing/{id}` |
| **AI Mentor** | `GET /api/mentor/context`, `POST /api/mentor/chat`, `GET /api/mentor/history`, `DELETE /api/mentor/history` |
| **Growth & Orders** | `POST/GET /api/growth/orders`, `PATCH/DELETE /api/growth/orders/{id}`, `POST/GET /api/growth/expenses`, `DELETE /api/growth/expenses/{id}`, `POST/GET /api/growth/milestones`, `GET /api/growth/summary`, `GET /api/growth/analytics` |
| **Schemes** | `GET /api/schemes` |

## 13. Screenshots

Capture screenshots of the live local demo (`http://127.0.0.1:5173`) and place them in `docs/screenshots/`:
- Landing Page with 3D Hero Illustration (`/`)
- Founder Onboarding (`/onboarding`)
- Opportunity Discovery & Side-by-Side Comparison (`/discover`)
- Business Simulator & Break-Even Analysis (`/business-simulator`)
- 30-Day Roadmap, Brand Studio & Marketing Studio (`/roadmap`, `/brand-studio`, `/marketing-studio`)
- Contextual AI Mentor with Voice Controls (`/mentor`)
- Growth Tracker & Actual Orders Analytics (`/growth`)

## 14. Deployment Configuration & Future Improvements

### Deployment Configs Included
- **Frontend (Vercel):** `frontend/vercel.json` with SPA fallback rewrites and security headers. Set `VITE_API_BASE_URL` to your deployed backend `/api` URL.
- **Backend (Render):** `render.yaml` pointing to `uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT`. Set `GEMINI_API_KEY` and `CORS_ORIGINS` (your Vercel domain) in Render dashboard.

*(Note: Deployment configuration files are prepared and verified locally; live cloud deployment should be triggered in your Vercel/Render accounts.)*

### Future Improvements
- User authentication with JWT/OAuth and multi-tenant PostgreSQL database
- Live verified government scheme API sync + regional state scheme filters
- Direct WhatsApp Business API sharing and printable PDF launch kits
- AI image generation for logos & social media poster templates
