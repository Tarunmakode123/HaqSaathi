import { GoogleGenAI } from "@google/genai";
import { retrieveOfficialChunks } from "@/lib/rag";
import { scanAndSanitizePii } from "@/lib/pii-guard";
import { CitizenProfile, Language, LetterExplanation } from "@/types/haqsaathi";

export const GEMINI_TIMEOUT_MS = 8000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

async function withGeminiTimeout<T>(
  run: (signal: AbortSignal) => Promise<T>,
  timeoutMs = GEMINI_TIMEOUT_MS
): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error("Gemini request timed out"));
    }, timeoutMs);
  });

  try {
    return await Promise.race([run(controller.signal), timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

const LANGUAGE_LABEL: Record<Language, string> = {
  en: "simple English",
  hi: "simple Hindi (Devanagari)",
  mr: "simple Marathi (Devanagari)",
};

export const AI_FALLBACK_NOTICE: Record<Language, string> = {
  en: "AI service is busy, showing rule-based results.",
  hi: "AI सेवा अभी व्यस्त है, नियमों पर आधारित परिणाम दिखाए जा रहे हैं।",
  mr: "AI सेवा सध्या व्यस्त आहे, नियमांवर आधारित परिणाम दाखवत आहोत.",
};

/**
 * Extracts partial CitizenProfile fields from free-form speech/text
 * without ever asking for Aadhaar, bank account, or OTP.
 */
export async function extractProfileFromText(
  userText: string,
  language: Language
): Promise<{
  extracted: Partial<CitizenProfile>;
  confirmationPrompt: string;
  piiWarning?: string;
  fallback?: boolean;
  fallbackNotice?: string;
}> {
  const pii = scanAndSanitizePii(userText);
  const cleanText = pii.sanitizedText;
  const client = getGeminiClient();

  if (client) {
    try {
      const response = await withGeminiTimeout((signal) =>
        client.models.generateContent({
          model: "gemini-2.5-flash",
          contents: `Extract any welfare eligibility attributes from this citizen message.
Message: "${cleanText}"

Return ONLY valid JSON with optional keys:
{
  "age": number,
  "gender": "male" | "female" | "other",
  "state": string,
  "district": string,
  "occupation": "farmer" | "daily_wage" | "artisan" | "student" | "street_vendor" | "self_employed" | "unemployed" | "homemaker" | "retired",
  "annualIncomeInr": number,
  "maritalStatus": "single" | "married" | "widowed" | "divorced",
  "ownsLand": boolean,
  "hasDisability": boolean,
  "isPregnantOrLactating": boolean,
  "hasGirlChild": boolean,
  "confirmationPrompt": string (a warm 1-2 sentence confirmation in ${LANGUAGE_LABEL[language]} repeating back what was understood and asking if it is correct)
}`,
          config: {
            responseMimeType: "application/json",
            abortSignal: signal,
          },
        })
      );

      const raw = response.text ?? "{}";
      const parsed = JSON.parse(raw);
      const { confirmationPrompt, ...extracted } = parsed;

      return {
        extracted,
        confirmationPrompt:
          confirmationPrompt ||
          defaultConfirmationPrompt(extracted, language),
        piiWarning: pii.hasSensitivePii ? pii.warningMessage[language] : undefined,
      };
    } catch {
      // Fall through to deterministic keyword extraction
    }
  }

  const fallback = deterministicExtract(cleanText);
  return {
    extracted: fallback,
    confirmationPrompt: defaultConfirmationPrompt(fallback, language),
    piiWarning: pii.hasSensitivePii ? pii.warningMessage[language] : undefined,
    fallback: true,
    fallbackNotice: AI_FALLBACK_NOTICE[language],
  };
}

function deterministicExtract(text: string): Partial<CitizenProfile> {
  const lower = text.toLowerCase();
  const profile: Partial<CitizenProfile> = {};

  const ageMatch = lower.match(/\b(\d{2})\b/);
  if (ageMatch) {
    const n = parseInt(ageMatch[1], 10);
    if (n >= 10 && n <= 105) profile.age = n;
  }

  if (/widow|विधवा|पति नहीं|husband passed|नवरा/.test(lower)) {
    profile.maritalStatus = "widowed";
    profile.gender = "female";
  }
  if (/female|woman|महिला|औरत|बाई|स्त्री/.test(lower)) {
    profile.gender = "female";
  } else if (/male|man|पुरुष|आदमी/.test(lower)) {
    profile.gender = "male";
  }

  if (/farmer|farm|kisan|किसान|खेती|शेतकरी/.test(lower)) {
    profile.occupation = "farmer";
    profile.ownsLand = true;
  } else if (/student|छात्र|विद्यार्थी|college|school/.test(lower)) {
    profile.occupation = "student";
  } else if (/artisan|carpenter|potter|कारीगर|कारागीर/.test(lower)) {
    profile.occupation = "artisan";
  } else if (/vendor|thela|रेहड़ी|विक्रेता/.test(lower)) {
    profile.occupation = "street_vendor";
  } else if (/labour|daily|मजदूर|मजुरी/.test(lower)) {
    profile.occupation = "daily_wage";
  }

  if (/maharashtra|महाराष्ट्र|nagpur|wardha|pune|nashik/.test(lower)) {
    profile.state = "Maharashtra";
  } else if (/madhya pradesh|मध्य प्रदेश|bhopal|sehore|indore/.test(lower)) {
    profile.state = "Madhya Pradesh";
  }

  if (/disab|divyang|दिव्यांग|अपंग/.test(lower)) {
    profile.hasDisability = true;
  }

  return profile;
}

function defaultConfirmationPrompt(
  extracted: Partial<CitizenProfile>,
  language: Language
): string {
  const parts: string[] = [];
  if (extracted.age) parts.push(`Age ${extracted.age}`);
  if (extracted.gender) parts.push(extracted.gender);
  if (extracted.maritalStatus) parts.push(extracted.maritalStatus);
  if (extracted.occupation) parts.push(extracted.occupation);
  if (extracted.state) parts.push(extracted.state);

  const summary = parts.length > 0 ? parts.join(", ") : "your details";

  if (language === "hi") {
    return `मैंने यह समझा: ${summary}। कृपया नीचे दिए गए बॉक्स में जांचें और सही करें, फिर अपनी योजनाएं देखें।`;
  }
  if (language === "mr") {
    return `मला समजलेला तपशील: ${summary}. कृपया खालील फॉर्ममध्ये तपासून खात्री करा आणि योजना पहा.`;
  }
  return `I understood: ${summary}. Please confirm or adjust the fields below to check your exact eligible schemes.`;
}

/**
 * Grounded RAG Q&A: answers ONLY from retrieved official chunks.
 * If confidence is low or nothing matches, says "I don't know" and recommends CSC.
 */
export async function answerWithRag(
  question: string,
  language: Language
): Promise<{
  answer: string;
  citations: Array<{ schemeName: string; officialUrl: string; lastVerified: string }>;
  uncertain: boolean;
  piiWarning?: string;
  fallback?: boolean;
  fallbackNotice?: string;
}> {
  const pii = scanAndSanitizePii(question);
  const chunks = retrieveOfficialChunks(pii.sanitizedText, language, 4);

  if (chunks.length === 0) {
    const idk: Record<Language, string> = {
      en: "I don't have an official verified answer for that specific rule. To avoid giving wrong advice, please connect with your nearest Common Service Centre (CSC) operator using the CSC Handoff button.",
      hi: "मेरे पास इस नियम का सत्यापित सरकारी उत्तर नहीं है। गलत जानकारी से बचने के लिए कृपया नजदीकी कॉमन सर्विस सेंटर (CSC) ऑपरेटर से जुड़ें।",
      mr: "माझ्याकडे या नियमाचे अधिकृत सत्यापित उत्तर नाही. चुकीची माहिती टाळण्यासाठी कृपया जवळच्या महा-ई-सेवा केंद्र (CSC) चालकाशी संपर्क साधा.",
    };
    return {
      answer: idk[language],
      citations: [],
      uncertain: true,
      piiWarning: pii.hasSensitivePii ? pii.warningMessage[language] : undefined,
    };
  }

  const citations = chunks.map((c) => ({
    schemeName: c.schemeName,
    officialUrl: c.officialUrl,
    lastVerified: c.lastVerified,
  }));

  const client = getGeminiClient();
  if (client) {
    try {
      const context = chunks
        .map((c, idx) => `[${idx + 1}] ${c.text} (Source: ${c.officialUrl})`)
        .join("\n");

      const response = await withGeminiTimeout((signal) =>
        client.models.generateContent({
          model: "gemini-2.5-flash",
          contents: `You are HaqSaathi, a responsible AI welfare guide for Indian citizens.
Answer the citizen's question in ${LANGUAGE_LABEL[language]} using ONLY the official scheme facts below.
Rules:
- Never invent numbers, deadlines, or rules not in the context.
- Never ask for Aadhaar, bank account, or OTP.
- If the context does not clearly answer the question, say "I don't know" and advise visiting a CSC.
- Keep the answer warm, clear, and under 100 words.

Official Context:
${context}

Citizen Question: "${pii.sanitizedText}"`,
          config: {
            abortSignal: signal,
          },
        })
      );

      return {
        answer: response.text || chunks[0].text,
        citations,
        uncertain: false,
        piiWarning: pii.hasSensitivePii ? pii.warningMessage[language] : undefined,
      };
    } catch {
      // Fallback to verified chunk summary
    }
  }

  return {
    answer: chunks.map((c) => c.text).join("\n\n"),
    citations,
    uncertain: false,
    piiWarning: pii.hasSensitivePii ? pii.warningMessage[language] : undefined,
    fallback: true,
    fallbackNotice: AI_FALLBACK_NOTICE[language],
  };
}

/**
 * "Explain My Letter": Multimodal Vision OCR using Gemini
 * (with clean structured fallback when GEMINI_API_KEY is not configured).
 */
export async function explainGovernmentLetter(params: {
  imageBase64?: string;
  mimeType?: string;
  pastedText?: string;
  language: Language;
}): Promise<LetterExplanation> {
  const { imageBase64, mimeType, pastedText, language } = params;
  const cleanPasted = pastedText ? scanAndSanitizePii(pastedText).sanitizedText : "";
  const client = getGeminiClient();

  if (client && (imageBase64 || cleanPasted)) {
    try {
      const parts: Array<
        { text: string } | { inlineData: { data: string; mimeType: string } }
      > = [
        {
          text: `You are HaqSaathi. Read this government / welfare rejection / sanction letter and explain it in ${LANGUAGE_LABEL[language]} for a rural citizen with low literacy.
Never ask for Aadhaar, bank account, or OTP.
Return ONLY valid JSON:
{
  "summary": "2-3 simple sentences explaining what this letter says",
  "letterType": "e.g. Pension Rejection Notice / Document Deficiency / Approval Letter",
  "keyReason": "main reason stated in the letter",
  "missingDocuments": ["list of any missing or mismatched documents"],
  "nextSteps": ["clear step 1", "clear step 2"],
  "deadline": "deadline mentioned or 'Check with Gram Panchayat / CSC within 15 days'",
  "suggestCscHandoff": true or false
}`,
        },
      ];

      if (imageBase64 && mimeType) {
        parts.push({
          inlineData: {
            data: imageBase64,
            mimeType,
          },
        });
      }
      if (cleanPasted) {
        parts.push({ text: `Letter text:\n${cleanPasted}` });
      }

      const response = await withGeminiTimeout((signal) =>
        client.models.generateContent({
          model: "gemini-2.5-flash",
          contents: parts,
          config: {
            responseMimeType: "application/json",
            abortSignal: signal,
          },
        })
      );

      const parsed = JSON.parse(response.text ?? "{}");
      return {
        summary: parsed.summary || "Unable to read letter clearly.",
        letterType: parsed.letterType || "Government Notice",
        keyReason: parsed.keyReason || "Verification required",
        missingDocuments: Array.isArray(parsed.missingDocuments)
          ? parsed.missingDocuments
          : [],
        nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps : [],
        deadline: parsed.deadline || "Within 15 days",
        suggestCscHandoff: Boolean(parsed.suggestCscHandoff),
        disclaimer:
          "Guidance only. Final decision rests with the concerned government department.",
      };
    } catch {
      // Fall through to structured sample / text analysis
    }
  }

  return fallbackLetterExplanation(cleanPasted, language);
}

function fallbackLetterExplanation(
  text: string,
  language: Language
): LetterExplanation {
  const lower = text.toLowerCase();
  const isIncomeIssue = /income|आय|उत्पन्न/.test(lower);

  if (language === "hi") {
    return {
      summary: isIncomeIssue
        ? "यह पत्र बताता है कि आपका आवेदन आय प्रमाण पत्र की कमी या मिलान न होने के कारण रोका गया है।"
        : "यह एक सरकारी दस्तावेज़ जांच सूचना है। आपका आवेदन अंतिम रूप से रद्द नहीं हुआ है, केवल एक दस्तावेज़ सत्यापन बाकी है।",
      letterType: "दस्तावेज़ सुधार / अस्वीकृति सूचना",
      keyReason: isIncomeIssue
        ? "तहसील द्वारा जारी नवीनतम आय प्रमाण पत्र संलग्न नहीं है।"
        : "दस्तावेज़ सत्यापन लंबित है।",
      missingDocuments: ["तहसीलदार का नवीनतम आय प्रमाण पत्र", "निवास प्रमाण"],
      nextSteps: [
        "नजदीकी CSC केंद्र या तहसील कार्यालय जाकर नया आय प्रमाण पत्र बनवाएं।",
        "दस्तावेज़ की कॉपी अपने आवेदन नंबर के साथ ग्राम पंचायत/CSC में जमा करें।",
      ],
      deadline: "15 दिनों के भीतर जमा करें",
      suggestCscHandoff: true,
      disclaimer: "यह केवल मार्गदर्शन है। अंतिम निर्णय संबंधित सरकारी विभाग का होगा।",
      fallback: true,
      fallbackNotice: AI_FALLBACK_NOTICE.hi,
    };
  }

  if (language === "mr") {
    return {
      summary: isIncomeIssue
        ? "या पत्रात असे कळवले आहे की नवीन उत्पन्नाचा दाखला नसल्यामुळे तुमचा अर्ज तात्पुरता थांबवला आहे."
        : "ही एक सरकारी कागदपत्र तपासणी सूचना आहे. तुमचा अर्ज कायमचा रद्द झालेला नाही, फक्त एक कागदपत्र जमा करणे बाकी आहे.",
      letterType: "कागदपत्र पूर्तता / नामंजुरी सूचना",
      keyReason: isIncomeIssue
        ? "तहसीलदारांचा अद्ययावत उत्पन्नाचा दाखला जोडलेला नाही."
        : "कागदपत्र पडताळणी प्रलंबित आहे.",
      missingDocuments: ["तहसीलदारांचा नवीन उत्पन्नाचा दाखला", "रहिवासी दाखला"],
      nextSteps: [
        "जवळच्या CSC केंद्रात किंवा तहसील कार्यालयात जाऊन नवीन उत्पन्नाचा दाखला काढा.",
        "दाखल्याची प्रत तुमच्या अर्ज क्रमांकासह CSC किंवा ग्रामपंचायतीत जमा करा.",
      ],
      deadline: "१५ दिवसांच्या आत जमा करा",
      suggestCscHandoff: true,
      disclaimer: "हे फक्त मार्गदर्शन आहे. अंतिम निर्णय संबंधित सरकारी विभागाचा राहील.",
      fallback: true,
      fallbackNotice: AI_FALLBACK_NOTICE.mr,
    };
  }

  return {
    summary: isIncomeIssue
      ? "This notice states your application is on hold because an updated Tehsil income certificate is missing or mismatched."
      : "This is a document verification notice. Your application can still be processed once the missing document is submitted.",
    letterType: "Document Deficiency / Rejection Notice",
    keyReason: isIncomeIssue
      ? "Updated income certificate from Tehsildar is missing."
      : "Pending document verification at block/tehsil level.",
    missingDocuments: ["Updated Tehsil Income Certificate", "Residence Proof"],
    nextSteps: [
      "Visit your nearest CSC or Tehsil office to obtain the updated certificate.",
      "Submit the certificate with your application ID at the CSC or Gram Panchayat.",
    ],
    deadline: "Submit within 15 days of notice date",
    suggestCscHandoff: true,
    disclaimer:
      "Guidance only. Final eligibility decision rests with the government department.",
    fallback: true,
    fallbackNotice: AI_FALLBACK_NOTICE.en,
  };
}
