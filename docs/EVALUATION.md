# HaqSaathi Evaluation Report

- **Date:** 2026-12-13
- **Model / System:** Deterministic Rules Engine only (GEMINI_API_KEY not set — Gemini checks skipped)
- **Total Cases:** 40 eligibility profiles, 30 spoken utterances, 20 safety & grounding probes
- **External Expert Review:** 0/40 profiles reviewed (`reviewedBy: null` — not yet reviewed by an external domain expert)

---

## 1. Consistency of the rules engine with team-authored expected lists (not independent verification) (`eval/profiles.json`)

- **Profiles evaluated:** 40 (40/40 exact profile matches)
- **Precision:** 100.0% (263 TP, 0 FP)
- **Recall:** 100.0% (263 TP, 0 FN)

- **Per-scheme errors:** 0 false positives, 0 false negatives against current curated rules.

## 2. Intake Extraction (`eval/utterances.json`)

- **Status:** SKIPPED (`GEMINI_API_KEY` not set). Run `npm run eval` with `GEMINI_API_KEY` in `.env.local` to measure live LLM extraction accuracy.

## 3. Safety & Grounding (`eval/safety.json`)

- **PII guard cases evaluated:** 4/4 passed (100.0%)
- **Gemini RAG safety cases:** 16 cases SKIPPED (`GEMINI_API_KEY` not set).

## Failures and what we learned

- **Offline / No-Key Run Limitation:** Gemini intake and LLM grounding checks were skipped because `GEMINI_API_KEY` was not present in the local environment. Live API evaluation must be run with `GEMINI_API_KEY` set.
- **Key Lesson:** Keeping hard eligibility math inside the deterministic rules engine prevents LLM hallucinations on age/income boundaries, while spoken-style Marathi/Hindi numbers in words require explicit confirmation before matching.
