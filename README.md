# HaqSaathi — Voice-First AI Welfare Guide

**HaqSaathi** ("companion for your rights") helps eligible Indian families discover and claim central & state welfare benefits in Hindi, Marathi, and English—via voice, WhatsApp, SMS, and offline-capable web.

## Architecture & Tech Stack
- **Framework:** Next.js (App Router), TypeScript, Tailwind CSS, PWA Service Worker
- **Database & Vector RAG:** Supabase (PostgreSQL + `pgvector`) — schema in [`supabase/schema.sql`](supabase/schema.sql)
- **LLM & Vision OCR:** Google Gemini API (`@google/genai`) for conversational intake, grounded RAG Q&A, and "Explain My Letter" OCR
- **Indian-Language Speech:** Sarvam AI (`saarika:v2` STT & `bulbul:v2` TTS) with browser Web Speech fallback
- **Eligibility Engine:** Deterministic TypeScript Rules Engine + Vitest accuracy evaluation suite
- **Omnichannel Webhooks:** `/api/webhooks/sms` & `/api/webhooks/whatsapp`
- **Responsible AI:** DPDP Act 2023 PII blocker (blocks Aadhaar, bank, OTP), official citations with last-verified dates, `"I don't know"` CSC human handoff

## Deploy on Vercel
1. Connect this GitHub repository to **Vercel** (Add New Project → Import).
2. Run [`supabase/schema.sql`](supabase/schema.sql) in your Supabase SQL Editor.
3. Add environment variables in Vercel Project Settings (see [`.env.example`](.env.example)):
   - `GEMINI_API_KEY`
   - `SARVAM_API_KEY`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Every push to `main` runs GitHub Actions CI (typecheck, lint, rules accuracy tests, production build) and auto-deploys on Vercel.
