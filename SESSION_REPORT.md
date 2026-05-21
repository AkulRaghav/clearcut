# ClearCut SSC CGL Platform — Development Session Report

**Date:** May 21, 2026  
**Project:** d:\clearcut\clearcut  
**Stack:** Next.js 14.2.4, React 18, TypeScript, Prisma (SQLite), Tailwind CSS, NextAuth  

---

## Summary of Everything Built

This session transformed a basic SSC CGL syllabus tracker into a full AI-powered exam preparation platform with mock papers, PYQs, AI chatbot, recommendations, QR codes, email verification, multi-language support, and a premium dark UI.

---

## 1. Mock Paper System (Complete Exam Engine)

**What was built:**
- 70 mock papers across 5 categories (Quant, Reasoning, English, GK, Full Length)
- 3 difficulty levels (Easy, Medium, Hard) — 15 papers per subject category
- 1925 questions in the question bank
- Dynamic question generation — each attempt pulls random questions from the pool
- Questions the user recently saw are deprioritized (anti-repetition)
- Option shuffling — A/B/C/D positions randomize each time
- Full timed exam interface with question palette, bookmarks, auto-submit
- Negative marking calculation (−0.5 per wrong answer)
- Detailed result page with answer review and explanations
- Attempt history page with filters

**Key files:**
- `src/app/api/mock-papers/[id]/start/route.ts` — Dynamic question selection
- `src/app/api/mock-papers/[id]/submit/route.ts` — Score calculation
- `src/app/api/mock-papers/[id]/review/route.ts` — Answer review
- `src/app/api/mock-papers/history/route.ts` — Attempt history API
- `src/app/dashboard/mock-papers/MockPapersClient.tsx` — Paper listing
- `src/app/dashboard/mock-papers/[id]/exam/ExamClient.tsx` — Exam interface
- `src/app/dashboard/mock-papers/[id]/result/ResultClient.tsx` — Results
- `src/app/dashboard/mock-papers/history/HistoryClient.tsx` — History page

---

## 2. PYQ System (589 Questions, Paginated)

**What was built:**
- 589 Previous Year Questions across all subjects
- Paginated API (20 per page) with infinite scroll frontend
- Filters: year, subject, topic, difficulty, status, search, mode (unseen only)
- Status tracking: Solved, Unsolved, Revision, Important
- Stats dashboard: total, solved, accuracy, revision count
- Anti-repetition: "Unseen Only" mode filters already-solved questions
- Bulk seed scripts for easy expansion

**Key files:**
- `src/app/api/pyq/route.ts` — Paginated API with filters
- `src/app/api/pyq/attempt/route.ts` — Submit answer
- `src/app/api/pyq/stats/route.ts` — Statistics
- `src/app/dashboard/pyq/PYQClient.tsx` — Infinite scroll UI
- `prisma/seed-pyq.ts` — Template-based seed (209 Qs)
- `prisma/seed-pyq-extra.ts` — Generated variations (run multiple times)

---

## 3. AI Chatbot (Conversational Engine)

**What was built:**
- Multi-provider LLM support: Google Gemini → Groq → OpenAI → Intelligent Fallback
- Intent detection (12 types: schedule, planning, timeline, concept, analysis, motivation, recommendation, quiz, exam_info, greeting, general)
- Conversation state analysis — detects follow-ups vs new questions
- User profile injection — every response uses actual performance data
- Dynamic study schedule generation (responds to "10 hour plan with breaks")
- Topic content generation for follow-up messages ("Grammar" → full error spotting rules)
- Repetition detection — compares against last 2 responses
- Feedback system (thumbs up/down, "too generic")
- Chat history with sessions
- Copy-to-clipboard, regenerate, and feedback buttons on messages
- Contextual follow-up suggestions after each response

**Key files:**
- `src/lib/ai/engine.ts` — Complete AI engine (intent, retrieval, generation, fallback)
- `src/app/api/chat/route.ts` — Chat API
- `src/app/api/chat/sessions/route.ts` — Session management
- `src/app/api/chat/feedback/route.ts` — Feedback API
- `src/app/dashboard/chat/ChatClient.tsx` — Chat UI

**To enable full LLM reasoning, add to .env:**
```
GEMINI_API_KEY=your_key  (free at https://aistudio.google.com/apikey)
GROQ_API_KEY=your_key    (free at https://console.groq.com)
```

---

## 4. Recommendation & Analytics Engine

**What was built:**
- Weak subject detection
- Study priority ranking
- Performance prediction (readiness levels)
- Consistency tracking via study streaks
- Personalized daily suggestions
- Subject-wise performance breakdown

**Key files:**
- `src/app/api/recommendations/route.ts`
- `src/app/api/dashboard/route.ts`

---

## 5. Authentication & Security

**What was built:**
- Email verification flow (token-based, expiring, single-use)
- Forgot password flow (sends reset link via email)
- Reset password page with strength indicator
- Password policy: 8+ chars, uppercase, lowercase, number, special char
- Tokens are SHA-256 hashed before storage
- Rate limiting (max 3 reset requests/hour)
- No email enumeration (always returns same message)
- Resend API integrated for real email delivery
- Phone number field ready (OTP service abstracted for Twilio)

**Key files:**
- `src/app/api/auth/forgot-password/route.ts`
- `src/app/api/auth/reset-password/route.ts`
- `src/app/api/auth/verify-email/route.ts`
- `src/app/forgot-password/page.tsx`
- `src/app/reset-password/page.tsx`
- `src/lib/services/email.ts` — Resend integration
- `src/lib/services/sms.ts` — Twilio-ready
- `src/lib/auth-utils.ts` — Token/OTP generation, password validation

---

## 6. QR Code System

**What was built:**
- Unique QR code per user containing signed stats
- HMAC-SHA256 signed payload (tamper-proof)
- QR displays: name, mocks taken, avg score, PYQs solved, completion %
- QR scanner via file upload (html5-qrcode)
- Verification API that validates signature before showing data

**Key files:**
- `src/app/api/profile/qr/route.ts` — Generate QR
- `src/app/api/profile/qr/verify/route.ts` — Verify scanned QR
- Profile page QR section in `src/app/dashboard/profile/ProfileClient.tsx`

---

## 7. Multi-Language Support (English + Hindi)

**What was built:**
- Translation dictionary with 60+ keys
- `useLocale()` hook for any component
- Language toggle in sidebar ("हि" / "EN")
- Persists in localStorage
- Scalable architecture for more languages

**Key files:**
- `src/lib/i18n.ts` — Translations
- `src/components/ui/LocaleProvider.tsx` — Context provider

---

## 8. Premium UI/Design System

**What was built:**
- CSS variable-based theme (light + dark)
- Dark mode as default
- Color palette: Indigo (#4f46e5), Violet, Cyan accents
- Premium card styles with hover elevation and glow
- 3D-style toggle pills (inset shadow container, raised active state)
- Glassmorphism card variant
- Gradient text utility
- Smooth transitions (200ms) on all interactive elements
- Theme toggle (sun/moon) in sidebar
- No hardcoded `bg-white` in dark mode

**Key files:**
- `src/app/globals.css` — Full design system
- `tailwind.config.js` — Custom palette with CSS variables
- `src/components/ui/ThemeToggle.tsx`

---

## 9. Dashboard Redesign

**Layout (inspired by StudyFlow):**
- 4 stat cards at top (Syllabus %, Mocks, Streak, PYQs)
- Two-column middle: Subject Progress bars + Next Steps task list
- Recent Mock Tests section
- Quick access footer grid

**Key file:** `src/app/dashboard/page.tsx`

---

## 10. Prelims Exam Pattern Table

**Added official SSC CGL Tier-I pattern:**
- 4 sections × 25 questions × 50 marks = 100 Qs, 200 marks, 60 min
- Negative marking note (−0.50)
- Language note (English & Hindi except English section)
- Strategy card below

**Key file:** `src/app/dashboard/prelims/PrelimsClient.tsx`

---

## Database Schema (Current State)

```
User (id, email, phone, name, passwordHash, emailVerified, phoneVerified, status)
Subject (id, name, phase, order, icon)
Topic (id, name, subjectId, order)
TopicProgress (userId, topicId, completed, completedAt)
MockTest (userId, name, testDate, score, totalMarks, phase, subjectTag)
MockPaper (id, title, category, difficulty, duration, totalMarks, negativeMarking)
MockQuestion (id, paperId, questionNo, question, options, correctAns, explanation, topic)
MockAttempt (id, userId, paperId, score, correct, incorrect, unanswered, timeTaken, status)
MockAnswer (attemptId, questionId, selectedAns, isCorrect, isBookmarked)
PYQ (id, year, question, options, correctAns, explanation, subject, topic, difficulty, phase)
PYQAttempt (userId, pyqId, selectedAns, isCorrect, status)
ChatSession (id, userId, title)
ChatMessage (id, sessionId, role, content, intent, feedback, feedbackNote)
UserPreference (userId, preferredLength, preferredLevel, studyGoal)
StudyStreak (userId, date, activities)
Recommendation (userId, type, title, message, priority)
VerificationToken (userId, token, type, expiresAt, usedAt)
PasswordResetToken (userId, token, expiresAt, usedAt)
PhoneOtp (userId, otpHash, expiresAt, attempts)
```

---

## Environment Variables (.env)

```
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-super-secret-key-change-this-in-production"
NEXTAUTH_URL="http://localhost:3000"
RESEND_API_KEY="re_3ANPbQsy_F6bBPqAkEa9ryMokqp4Gaagx"
EMAIL_FROM="onboarding@resend.dev"
# GEMINI_API_KEY=  (add for full AI chatbot)
# GROQ_API_KEY=    (add for full AI chatbot)
```

---

## How to Run

```bash
cd d:\clearcut\clearcut
npm install
npx prisma db push
npx tsx prisma/seed.ts
npx tsx prisma/seed-pyq.ts
npx tsx prisma/seed-pyq-extra.ts
npm run dev
```

Open: http://localhost:3000  
Login: demo@clearcut.app / demo1234

---

## Packages Installed This Session

- `openai` — OpenAI SDK
- `ai` — Vercel AI SDK
- `groq-sdk` — Groq (free LLM)
- `@google/generative-ai` — Google Gemini (free LLM)
- `react-hot-toast` — Toast notifications
- `react-markdown` — Markdown rendering
- `zod` — Validation
- `qrcode` + `@types/qrcode` — QR generation
- `html5-qrcode` — QR scanning
- `next-intl` — i18n (installed but using custom lightweight system)

---

## Known Limitations

1. **Chatbot quality** — Without a Gemini/Groq API key, uses intelligent rule-based fallback. Add a free key for ChatGPT-quality responses.
2. **Email delivery** — Resend free tier only sends to the email you signed up with OR requires a verified domain. Reset links are also logged to server console.
3. **SMS OTP** — Service is abstracted but needs Twilio credentials to actually send.
4. **PYQ count** — 589 currently. Run `seed-pyq-extra.ts` again to add more.
5. **Language switching** — Only navigation/labels translate. Page content (questions, explanations) remains in English.

---

## What to Do Next (Priorities)

1. Add `GEMINI_API_KEY` for real AI chatbot (free, 30 seconds)
2. Verify a custom domain on Resend for email delivery to any address
3. Deploy to Vercel with PostgreSQL (Neon/Supabase)
4. Add more PYQs via bulk import or seed scripts
5. Add Framer Motion for page transitions
6. Build admin panel for question management
