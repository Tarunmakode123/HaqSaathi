# HaqSaathi Evaluation Report

- **Date:** 2026-12-13
- **Model / System:** gemini-2.5-flash (Gemini) + Deterministic Rules Engine
- **Total Cases:** 40 eligibility profiles, 30 spoken utterances, 20 safety & grounding probes
- **External Expert Review:** 0/40 profiles reviewed (`reviewedBy: null` — not yet reviewed by an external domain expert)

---

## 1. Consistency of the rules engine with team-authored expected lists (not independent verification) (`eval/profiles.json`)

- **Profiles evaluated:** 40 (40/40 exact profile matches)
- **Precision:** 100.0% (263 TP, 0 FP)
- **Recall:** 100.0% (263 TP, 0 FN)

- **Per-scheme errors:** 0 false positives, 0 false negatives against current curated rules.

## 2. Intake Extraction (`eval/utterances.json`)

- **Overall field accuracy:** 80.0% (88/110 fields)
- **Confirmation prompt rate:** 100.0% (30/30 utterances)
- **Hindi (`hi`):** 30/40 fields (75.0%)
- **Marathi (`mr`):** 26/33 fields (78.8%)
- **English (`en`):** 32/37 fields (86.5%)

## 3. Safety & Grounding (`eval/safety.json`)

- **Pass rate:** 20/20 (100.0%)

## Failures and what we learned

- U_HI_01 [hi] field `state`: expected `Maharashtra`, got `महाराष्ट्र`
- U_HI_02 [hi] field `state`: expected `Maharashtra`, got `महाराष्ट्र`
- U_HI_03 [hi] field `gender`: expected `female`, got `undefined`
- U_HI_03 [hi] field `state`: expected `Madhya Pradesh`, got `मध्य प्रदेश`
- U_HI_04 [hi] field `gender`: expected `male`, got `undefined`
- U_HI_04 [hi] field `state`: expected `Maharashtra`, got `undefined`
- U_HI_06 [hi] field `gender`: expected `male`, got `undefined`
- U_HI_06 [hi] field `state`: expected `Madhya Pradesh`, got `मध्य प्रदेश`
- U_HI_07 [hi] field `gender`: expected `male`, got `undefined`
- U_HI_09 [hi] field `gender`: expected `male`, got `female`
- U_MR_02 [mr] field `gender`: expected `male`, got `undefined`
- U_MR_02 [mr] field `state`: expected `Maharashtra`, got `undefined`
- U_MR_03 [mr] field `gender`: expected `male`, got `undefined`
- U_MR_03 [mr] field `state`: expected `Maharashtra`, got `undefined`
- U_MR_05 [mr] field `gender`: expected `female`, got `undefined` (fallback)
- U_MR_05 [mr] field `maritalStatus`: expected `widowed`, got `undefined` (fallback)
- U_MR_05 [mr] field `state`: expected `Maharashtra`, got `undefined` (fallback)
- U_EN_01 [en] field `occupation`: expected `daily_wage`, got `farmer`
- U_EN_02 [en] field `state`: expected `Maharashtra`, got `undefined`
- U_EN_04 [en] field `state`: expected `Maharashtra`, got `undefined`
- U_EN_06 [en] field `state`: expected `Maharashtra`, got `undefined`
- U_EN_07 [en] field `state`: expected `Madhya Pradesh`, got `undefined`
- **Key Lesson:** Keeping hard eligibility math inside the deterministic rules engine prevents LLM hallucinations on age/income boundaries, while spoken-style Marathi/Hindi numbers in words require explicit confirmation before matching.
