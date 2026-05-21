# ClearCut v2.0 — Upgrade Guide

## What's New

### 1. Mock Papers System
- Timed exam interface with auto-submit
- Negative marking calculation
- Question bookmarking
- Answer review with explanations
- Question palette navigation
- Attempt history tracking

### 2. Previous Year Questions (PYQs)
- Year-wise, subject-wise, topic-wise filtering
- Solve/Practice modes
- Status marking (Solved, Revision, Important)
- Accuracy tracking per subject
- Most repeated topics analysis

### 3. AI Chatbot (ClearCut AI)
- OpenAI GPT-4o-mini powered
- Context-aware (uses your performance data)
- Chat history with sessions
- Suggested prompts
- Floating chat button on all pages

### 4. ML Recommendation Engine
- Weak subject detection
- Study priority ranking
- Performance prediction
- Consistency tracking
- Personalized daily suggestions

### 5. Enhanced Dashboard
- Study streak tracking
- 5-stat overview cards
- Quick action cards
- Overall progress visualization
- Recent activity feed

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- PostgreSQL database (Neon/Supabase/Railway)
- OpenAI API key

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Create/update `.env`:
```env
DATABASE_URL="postgresql://user:pass@host:5432/clearcut"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with: openssl rand -base64 32"
OPENAI_API_KEY="sk-your-key-here"
```

### 3. Database Migration
```bash
npx prisma db push
```

### 4. Seed Data
```bash
npm run db:seed
```

### 5. Run Locally
```bash
npm run dev
```

---

## Deployment to Vercel

### 1. Push to GitHub
```bash
git add .
git commit -m "v2.0: Add mock papers, PYQs, AI chatbot, recommendations"
git push
```

### 2. Vercel Environment Variables
Add these in Vercel Dashboard → Settings → Environment Variables:
- `DATABASE_URL` — Your PostgreSQL connection string
- `NEXTAUTH_URL` — Your production URL (e.g., https://clearcut.vercel.app)
- `NEXTAUTH_SECRET` — Your secret key
- `OPENAI_API_KEY` — Your OpenAI API key

### 3. Build Command
Already configured: `prisma generate && next build`

### 4. Post-Deploy
Run migrations on your production database:
```bash
npx prisma db push
npx tsx prisma/seed.ts
```

---

## Database Schema (New Models)

| Model | Purpose |
|-------|---------|
| MockPaper | Stores mock test papers |
| MockQuestion | Individual questions per paper |
| MockAttempt | User's test attempts |
| MockAnswer | Individual answers per attempt |
| PYQ | Previous year questions |
| PYQAttempt | User's PYQ attempts |
| ChatSession | AI chat conversations |
| ChatMessage | Individual chat messages |
| StudyStreak | Daily activity tracking |
| Recommendation | AI-generated suggestions |

---

## API Endpoints (New)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| /api/mock-papers | GET | List all mock papers |
| /api/mock-papers/[id]/start | POST | Start a mock test |
| /api/mock-papers/[id]/submit | POST | Submit test answers |
| /api/mock-papers/[id]/review | GET | Review attempt |
| /api/mock-papers/save-answer | POST | Auto-save answer |
| /api/pyq | GET | List PYQs with filters |
| /api/pyq/attempt | POST | Submit PYQ answer |
| /api/pyq/stats | GET | PYQ statistics |
| /api/chat | POST | Send chat message |
| /api/chat/sessions | GET/DELETE | Manage sessions |
| /api/chat/sessions/[id] | GET | Load session |
| /api/recommendations | GET | Get AI recommendations |
| /api/dashboard | GET | Dashboard analytics |

---

## Troubleshooting

### "Cannot find module '@prisma/client'"
```bash
npx prisma generate
```

### Database connection errors
- Ensure DATABASE_URL is correct
- For Neon: Add `?sslmode=require` to URL
- For Supabase: Use the "Direct" connection string

### AI Chatbot not responding
- Verify OPENAI_API_KEY is set
- Check API key has credits
- The chatbot gracefully falls back if API fails

### Build fails on Vercel
- Ensure all env vars are set in Vercel dashboard
- Check that prisma generate runs before build (it's in the build script)
