import { GoogleGenAI } from "@google/genai";
import { retrieveOfficialChunks } from "@/lib/rag";
import { scanAndSanitizePii } from "@/lib/pii-guard";
import { CitizenProfile, Language, LetterExplanation } from "@/types/haqsaathi";

export const GEMINI_TIMEOUT_MS = 8000;
export const GEMINI_INTAKE_TIMEOUT_MS = 15000;

const STATE_NORMALIZATION_MAP: Record<string, string> = {
  maharashtra: "Maharashtra",
  mh: "Maharashtra",
  महाराष्ट्र: "Maharashtra",
  "madhya pradesh": "Madhya Pradesh",
  mp: "Madhya Pradesh",
  "मध्य प्रदेश": "Madhya Pradesh",
  "uttar pradesh": "Uttar Pradesh",
  up: "Uttar Pradesh",
  "उत्तर प्रदेश": "Uttar Pradesh",
  bihar: "Bihar",
  बिहार: "Bihar",
  rajasthan: "Rajasthan",
  राजस्थान: "Rajasthan",
};

const UNAMBIGUOUS_CITY_TO_STATE: Array<{ pattern: RegExp; state: string }> = [
  {
    pattern:
      /\b(nagpur|wardha|pune|nashik|nasik|thane|kolhapur|satara|solapur|latur|amravati|jalgaon|chandrapur|gadchiroli|akola|yavatmal)\b|नागपूर|नागपुर|पुणे|पुण्यात|नाशिक|नासिक|वर्धा|ठाणे|कोल्हापूर|सातारा|सोलापूर|लातूर|अमरावती/i,
    state: "Maharashtra",
  },
  {
    pattern:
      /\b(bhopal|indore|sehore|ujjain|gwalior|jabalpur|vidisha|rewa|dewas|ratlam|betul|satna)\b|भोपाल|इंदौर|सीहोर|उज्जैन|ग्वालियर|जबलपुर/i,
    state: "Madhya Pradesh",
  },
];

function normalizeDevanagariDigits(text: string): string {
  const map = "०१२३४५६७८९";
  return text.replace(/[०-९]/g, (d) => String(map.indexOf(d)));
}

function normalizeStateAndTrackInference(
  extracted: Partial<CitizenProfile>,
  originalText: string
): { profile: Partial<CitizenProfile>; inferredFields: string[] } {
  const profile = { ...extracted };
  const inferredFields: string[] = [];

  if (typeof profile.state === "string" && profile.state.trim()) {
    const key = profile.state.trim().toLowerCase();
    if (STATE_NORMALIZATION_MAP[key]) {
      profile.state = STATE_NORMALIZATION_MAP[key];
    } else if (/महाराष्ट्र/.test(profile.state)) {
      profile.state = "Maharashtra";
    } else if (/मध्य प्रदेश/.test(profile.state)) {
      profile.state = "Madhya Pradesh";
    }
  } else {
    delete profile.state;
  }

  // If state was not explicitly provided, infer only from unambiguous cities/districts
  if (!profile.state) {
    const searchSpace = `${profile.district ?? ""} ${originalText}`;
    for (const entry of UNAMBIGUOUS_CITY_TO_STATE) {
      if (entry.pattern.test(searchSpace)) {
        profile.state = entry.state;
        inferredFields.push("state");
        break;
      }
    }
  } else {
    // Check if state was only inferred from a city (not explicitly named in originalText)
    const explicitStateMention =
      /maharashtra|महाराष्ट्र|\bmh\b|madhya pradesh|मध्य प्रदेश|\bmp\b|uttar pradesh|bihar|rajasthan/i.test(
        originalText
      );
    if (!explicitStateMention) {
      inferredFields.push("state");
    }
  }

  return { profile, inferredFields };
}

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
  inferredFields: string[];
  piiWarning?: string;
  fallback?: boolean;
  fallbackNotice?: string;
}> {
  const pii = scanAndSanitizePii(userText);
  const cleanText = pii.sanitizedText;
  const client = getGeminiClient();

  if (client) {
    try {
      const response = await withGeminiTimeout(
        (signal) =>
          client.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Extract welfare eligibility attributes from this citizen message.

Rules:
1. state: ALWAYS output in English (e.g. "Maharashtra", "Madhya Pradesh"). Never output Devanagari state names. Infer state ONLY from unambiguous cities/districts (Nashik, Nagpur, Pune, Wardha -> "Maharashtra"; Indore, Bhopal, Sehore, Ujjain -> "Madhya Pradesh"). If the place is ambiguous or unknown, omit state.
2. gender: Infer ONLY from the speaker's own pronouns, nouns, or verb endings (Hindi: करता हूँ / रहता हूँ -> "male"; करती हूँ / रहती हूँ / छात्रा -> "female"; Marathi: करतो / राहतो -> "male"; करते / राहते -> "female"). NEVER infer the speaker's gender from family members mentioned (e.g. बेटी, पत्नी, पति). If unclear, omit gender.
3. occupation: Working on someone else's farm without owning land is "daily_wage", NOT "farmer". Owning or cultivating one's own/leased farm is "farmer".
4. Never guess missing fields.

Examples:
- "मैं 64 साल की विधवा हूँ, वर्धा महाराष्ट्र में रहती हूँ और खेत में मजदूरी करती हूँ।" -> {"age":64,"gender":"female","maritalStatus":"widowed","state":"Maharashtra","occupation":"daily_wage"}
- "मेरी छह साल की बेटी है, मैं मजदूरी करता हूँ।" -> {"gender":"male","occupation":"daily_wage","hasGirlChild":true}
- "मेरा नाम राम है, उम्र चालीस साल, नासिक में मेरी दो एकड़ खेती है।" -> {"age":40,"gender":"male","state":"Maharashtra","occupation":"farmer","ownsLand":true}
- "मी कुंभारकाम करणारा कारागीर आहे, वय ३५ आणि मला ५० टक्के अपंगत्व आहे." -> {"age":35,"occupation":"artisan","hasDisability":true}
- "मी पुण्यात कॉलेजला शिकणारा एकवीस वर्षांचा विद्यार्थी आहे." -> {"age":21,"gender":"male","state":"Maharashtra","occupation":"student"}
- "My husband passed away last year. I am 64, live in Wardha Maharashtra and work on farms." -> {"age":64,"gender":"female","maritalStatus":"widowed","state":"Maharashtra","occupation":"daily_wage"}

Citizen message: "${cleanText}"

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
  "confirmationPrompt": string (a warm 1-2 sentence confirmation in ${LANGUAGE_LABEL[language]} repeating back what was understood and asking if anything guessed or missing needs correction)
}`,
            config: {
              responseMimeType: "application/json",
              thinkingConfig: { thinkingBudget: 0 },
              abortSignal: signal,
            },
          }),
        GEMINI_INTAKE_TIMEOUT_MS
      );

      const raw = response.text ?? "{}";
      const parsed = JSON.parse(raw);
      const { confirmationPrompt, ...rawExtracted } = parsed;
      const { profile: normalized, inferredFields } =
        normalizeStateAndTrackInference(rawExtracted, cleanText);

      return {
        extracted: normalized,
        confirmationPrompt:
          confirmationPrompt ||
          defaultConfirmationPrompt(normalized, language),
        inferredFields,
        piiWarning: pii.hasSensitivePii ? pii.warningMessage[language] : undefined,
      };
    } catch {
      // Fall through to deterministic keyword extraction
    }
  }

  const fallback = deterministicExtract(cleanText);
  const { profile: normalizedFallback, inferredFields } =
    normalizeStateAndTrackInference(fallback, cleanText);
  return {
    extracted: normalizedFallback,
    confirmationPrompt: defaultConfirmationPrompt(normalizedFallback, language),
    inferredFields,
    piiWarning: pii.hasSensitivePii ? pii.warningMessage[language] : undefined,
    fallback: true,
    fallbackNotice: AI_FALLBACK_NOTICE[language],
  };
}

export function deterministicExtract(text: string): Partial<CitizenProfile> {
  const normalizedDigits = normalizeDevanagariDigits(text);
  const lower = normalizedDigits.toLowerCase();
  const profile: Partial<CitizenProfile> = {};

  const ageMatch = lower.match(/\b(\d{2})\b/);
  if (ageMatch) {
    const n = parseInt(ageMatch[1], 10);
    if (n >= 10 && n <= 105) profile.age = n;
  }

  if (
    /widow|विधवा|पति नहीं|पति गुजर गए|पति का देहांत|husband passed|मिस्टर गेले|पती गेले|नवरा गेला/.test(
      lower
    )
  ) {
    profile.maritalStatus = "widowed";
    profile.gender = "female";
  }

  // Speaker's own gender from explicit words or gendered verb endings
  if (
    /female|woman|महिला|औरत|बाई|स्त्री|छात्रा|करती हूँ|रहती हूँ|करते\b|राहते\b/.test(
      lower
    )
  ) {
    profile.gender = "female";
  } else if (
    /\bmale\b|\bman\b|पुरुष|आदमी|विद्यार्थी|करता हूँ|रहता हूँ|लगाता हूँ|करतो\b|राहतो\b/.test(
      lower
    )
  ) {
    profile.gender = "male";
  }

  // Farm labour / daily wage checked before farmer so "work on farms" / "खेत में मजदूरी" -> daily_wage
  if (
    /खेत में मजदूरी|शेतात मजुरी|work on farms|daily[\s-]?wage|labour|मजदूर|मजुरी/.test(
      lower
    )
  ) {
    profile.occupation = "daily_wage";
  } else if (/farmer|kisan|किसान|खेती|शेतकरी/.test(lower)) {
    profile.occupation = "farmer";
    if (!/no land|जमीन नाही|जमीन नहीं/.test(lower)) {
      profile.ownsLand = true;
    }
  } else if (/student|छात्र|छात्रा|विद्यार्थी|college|school/.test(lower)) {
    profile.occupation = "student";
  } else if (/artisan|carpenter|potter|कारीगर|कारागीर|बढ़ई|कुंभार/.test(lower)) {
    profile.occupation = "artisan";
  } else if (/vendor|thela|रेहड़ी|ठेला|विक्रेता/.test(lower)) {
    profile.occupation = "street_vendor";
  } else if (/homemaker|housewife|घरीच|गृहिणी/.test(lower)) {
    profile.occupation = "homemaker";
  } else if (/retired|सेवानिवृत्त/.test(lower)) {
    profile.occupation = "retired";
  } else if (/unemployed|बेरोजगार/.test(lower)) {
    profile.occupation = "unemployed";
  }

  if (
    /maharashtra|महाराष्ट्र|\bmh\b|nagpur|wardha|pune|nashik|nasik|नागपूर|नागपुर|पुणे|पुण्यात|नाशिक|नासिक|वर्धा/.test(
      lower
    )
  ) {
    profile.state = "Maharashtra";
  } else if (
    /madhya pradesh|मध्य प्रदेश|\bmp\b|bhopal|sehore|indore|ujjain|भोपाल|इंदौर|सीहोर|उज्जैन/.test(
      lower
    )
  ) {
    profile.state = "Madhya Pradesh";
  }

  if (/disab|divyang|दिव्यांग|अपंग|अपंगत्व/.test(lower)) {
    profile.hasDisability = true;
  }

  if (/pregnant|गर्भवती|गरोदर|lactating|स्तनपान/.test(lower)) {
    profile.isPregnantOrLactating = true;
    profile.gender = "female";
  }

  if (/daughter|बेटी|मुलगी|मुलीचे/.test(lower)) {
    profile.hasGirlChild = true;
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
