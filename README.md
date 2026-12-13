# HaqSaathi — Voice-First AI Welfare Guide

**HaqSaathi** ("companion for your rights") helps eligible Indian families discover and claim central & state welfare benefits in Hindi, Marathi, and English—via voice, SMS commands, and offline-capable web.

## Architecture & Tech Stack
- **Framework:** Next.js (App Router), TypeScript, Tailwind CSS, PWA Service Worker
- **Database:** Supabase (PostgreSQL) — schema in [`supabase/schema.sql`](supabase/schema.sql) (includes `pgvector` tables for planned future vector retrieval)
- **LLM & Vision OCR:** Google Gemini API (`@google/genai`) for conversational intake, grounded Q&A, and "Explain My Letter" OCR (with deterministic fallbacks)
- **Retrieval (RAG):** Keyword-based retrieval (`src/lib/rag.ts`) over curated scheme data in `src/data/schemes.ts`
- **Indian-Language Speech:** Sarvam AI (`saarika:v2` STT & `bulbul:v2` TTS) with browser Web Speech fallback
- **Eligibility Engine:** Deterministic TypeScript Rules Engine + Vitest accuracy evaluation suite
- **Omnichannel Webhooks:** `/api/webhooks/sms` & `/api/webhooks/whatsapp` (incoming webhook parsing)
- **Responsible AI:** DPDP Act 2023 PII blocker (blocks Aadhaar, bank accounts near bank/account keywords, IFSC, OTP), official citations with last-verified dates, `"I don't know"` CSC human handoff

## Limitations and what is simulated
- **Application Status Tracking (`/track`):** Uses sample applications (`HS-1042`, `HS-2088`, `HS-3190`) for demonstration. Real status updates would come from official government portals or state APIs. The reminder consent checkbox is disabled in the demo (`Demo: reminders are not sent yet`).
- **CSC Handoff & District Analytics (`/csc`):** District awareness analytics use sample data. The CSC handoff queue is demo-only; if Supabase is unavailable or fails, handoffs are saved temporarily in memory.
- **Toll-Free Missed Call (`/offline`):** `1800-XXX-HAQ1` is a demo number (not live yet), and the automated IVR callback flow is planned for pilot rollout. The SMS simulator (`/api/webhooks/sms`) runs live against the deterministic rules engine.
- **WhatsApp Webhook (`/api/webhooks/whatsapp`):** Handles Meta webhook verification and processes incoming text messages into a JSON RAG reply, but does not send outbound replies back through the Meta WhatsApp Graph API yet.
- **Retrieval (`src/lib/rag.ts`):** Uses keyword-based scoring over the 22 curated schemes in `src/data/schemes.ts`. The `pgvector` embeddings and `match_scheme_chunks` RPC in `supabase/schema.sql` are planned future work.
- **Health Check (`/api/health`):** Reports whether environment variables are configured, not live external database or API connectivity.

## Evaluation
- Reproducible evaluation suite in [`eval/`](eval/) (`npm run eval`) writing results to [`docs/EVALUATION.md`](docs/EVALUATION.md).
- Covers 40 citizen eligibility profiles (Maharashtra & Madhya Pradesh), 30 spoken Hindi/Marathi/English utterances, and 20 safety/grounding probes.
- **Honesty note:** Expected answers in `eval/profiles.json` are curated from official scheme guidelines (`reviewedBy: null`) and have **not yet been reviewed by an external domain expert**.

## Expert review
- Generate a blind review pack with `npm run eval:review-sheet`, which writes `eval/review/reviewer-sheet.csv` (without expected answers or engine output) and `eval/review/scheme-list.csv`.
- An external reviewer (such as a CSC operator or social worker) fills in their name/role in the top header line and lists eligible schemes per profile.
- Run `npm run eval:compare -- <reviewed.csv>` to compare the reviewer's decisions directly against the rules engine and generate `docs/EXPERT-REVIEW.md`.
- **Status:** No external review has been completed until `docs/EXPERT-REVIEW.md` exists.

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
