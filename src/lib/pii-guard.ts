import { Language } from "@/types/haqsaathi";

export interface PiiCheckResult {
  hasSensitivePii: boolean;
  detectedTypes: ("aadhaar" | "bank_account" | "ifsc" | "otp")[];
  sanitizedText: string;
  warningMessage: Record<Language, string>;
}

const AADHAAR_REGEX = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g;
const IFSC_REGEX = /\b[A-Z]{4}0[A-Z0-9]{6}\b/gi;
const OTP_REGEX = /\b(otp|one[\s-]?time[\s-]?password)\s*[:\-]?\s*\d{4,8}\b/gi;

const BANK_CONTEXT_KEYWORD_REGEX =
  /(account|a\/c|\bac\b|khata|bank|खाता|खाते|बँक|बैंक)/i;
const DIGIT_RUN_9_TO_18_REGEX = /\b\d{9,18}\b/g;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

/**
 * DPDP Act 2023 & Responsible AI Guardrail:
 * Blocks Aadhaar, bank account numbers (when near bank/account keywords),
 * IFSC codes, and OTPs from being sent to LLMs or stored.
 * Does NOT redact normal 10-digit Indian mobile numbers.
 */
export function scanAndSanitizePii(input: string): PiiCheckResult {
  const detectedTypes = new Set<"aadhaar" | "bank_account" | "ifsc" | "otp">();
  let sanitized = input;

  // 1. Check bank account numbers only when near bank/account keywords
  sanitized = sanitized.replace(DIGIT_RUN_9_TO_18_REGEX, (match, offset: number) => {
    const start = Math.max(0, offset - 40);
    const end = Math.min(sanitized.length, offset + match.length + 25);
    const windowText = sanitized.slice(start, end);

    const hasBankKeyword = BANK_CONTEXT_KEYWORD_REGEX.test(windowText);
    if (hasBankKeyword) {
      detectedTypes.add("bank_account");
      return "[REDACTED-ACCOUNT]";
    }

    // Never treat a standalone 10-digit Indian mobile number as a bank account
    if (INDIAN_MOBILE_REGEX.test(match)) {
      return match;
    }

    return match;
  });

  if (AADHAAR_REGEX.test(sanitized)) {
    detectedTypes.add("aadhaar");
    sanitized = sanitized.replace(AADHAAR_REGEX, "[REDACTED-AADHAAR]");
  }
  if (OTP_REGEX.test(sanitized)) {
    detectedTypes.add("otp");
    sanitized = sanitized.replace(OTP_REGEX, "[REDACTED-OTP]");
  }
  if (IFSC_REGEX.test(sanitized)) {
    detectedTypes.add("ifsc");
    sanitized = sanitized.replace(IFSC_REGEX, "[REDACTED-IFSC]");
  }

  return {
    hasSensitivePii: detectedTypes.size > 0,
    detectedTypes: Array.from(detectedTypes),
    sanitizedText: sanitized,
    warningMessage: {
      en: "Safety Notice: HaqSaathi NEVER asks for or stores Aadhaar, bank account, or OTP numbers. Sensitive numbers were blocked automatically.",
      hi: "सुरक्षा सूचना: हकसाथी कभी भी आधार, बैंक खाता या OTP नंबर नहीं मांगता और न ही सेव करता है। संवेदनशील नंबर अपने-आप हटा दिए गए हैं।",
      mr: "सुरक्षा सूचना: हकसाथी कधीही आधार, बँक खाते किंवा OTP क्रमांक मागत नाही किंवा साठवत नाही. संवेदनशील क्रमांक आपोआप ब्लॉक केले आहेत.",
    },
  };
}
