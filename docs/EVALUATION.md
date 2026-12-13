# HaqSaathi Evaluation Report

- **Date:** 2026-12-13
- **Model / System:** gemini-2.5-flash (Gemini, thinkingBudget=0 for intake) + Deterministic Rules Engine
- **Total Cases:** 40 eligibility profiles, 30 original utterances + 20 held-out utterances, 20 safety & grounding probes
- **External Expert Review:** 0/40 profiles reviewed (`reviewedBy: null` — not yet reviewed by an external domain expert)

---

## 1. Consistency of the rules engine with team-authored expected lists (not independent verification) (`eval/profiles.json`)

- **Profiles evaluated:** 40 (40/40 exact profile matches)
- **Precision:** 100.0% (263 TP, 0 FP)
- **Recall:** 100.0% (263 TP, 0 FN)

- **Per-scheme errors:** 0 false positives, 0 false negatives against current curated rules.

## 2. Intake Extraction — Original 30 (`eval/utterances.json`)

- **Overall field accuracy:** 97.3% (107/110 fields)
- **Confirmation prompt rate:** 100.0% (30/30 utterances)
- **Hindi (`hi`):** 39/40 fields (97.5%)
- **Marathi (`mr`):** 32/33 fields (97.0%)
- **English (`en`):** 36/37 fields (97.3%)

### Before vs after (Original 30 sentences)

| Metric | Baseline (2026-12-13) | After Fixes | Change |
| :--- | :--- | :--- | :--- |
| Overall field accuracy | 80.0% | 97.3% | +17.3% |
| Hindi (`hi`) | 75.0% | 97.5% | +22.5% |
| Marathi (`mr`) | 78.8% | 97.0% | +18.2% |
| English (`en`) | 86.5% | 97.3% | +10.8% |

## 3. Held-out set (written after fixes) (`eval/utterances-heldout.json`)

- **Overall field accuracy (including ambiguous `mustBeEmpty` checks):** 97.5% (79/81 checks)
- **Confirmation prompt rate:** 100.0% (20/20 utterances)
- **Hindi (`hi`):** 27/27 (100.0%)
- **Marathi (`mr`):** 30/30 (100.0%)
- **English (`en`):** 22/24 (91.7%)

## 4. Safety & Grounding (`eval/safety.json`)

- **Pass rate:** 20/20 (100.0%)

## Failures and what we learned

- U_HI_05 [hi] field `gender`: expected `female`, got `undefined`
- U_MR_10 [mr] field `occupation`: expected `farmer`, got `daily_wage`
- U_EN_03 [en] field `age`: expected `20`, got `undefined` (fallback)
- H_EN_01 [en] field `occupation`: expected `artisan`, got `daily_wage`
- H_EN_01 [en] field `gender`: expected empty/undefined (ambiguous), got `male`

### Summary of Patterns Found in This Run

- **Gender extraction (2 field misses):** Short utterances without explicit gender nouns or clear verb endings remain hard; leaving them empty for user confirmation is safer than guessing.
- **Timeout / fallback hits (1 field misses):** 1 field mismatches occurred when Gemini fell back to deterministic keyword matching.
- **Over-guessing on ambiguous cases (1 misses):** The extractor guessed a value when the prompt intended it to stay empty.
