import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  answerWithRag,
  extractProfileFromText,
  AI_FALLBACK_NOTICE,
} from "@/lib/gemini";
import { enforceRateLimit } from "@/lib/rate-limit";
import { Language } from "@/types/haqsaathi";

const AssistantSchema = z.object({
  mode: z.enum(["intake", "qa"]),
  text: z.string().trim().min(1).max(1000),
  language: z.enum(["en", "hi", "mr"]).default("en"),
});

const BAD_INPUT_MESSAGES: Record<Language, string> = {
  en: "Please enter a valid message between 1 and 1000 characters.",
  hi: "कृपया 1 से 1000 अक्षरों के बीच एक मान्य संदेश लिखें।",
  mr: "कृपया 1 ते 1000 अक्षरांपर्यंत वैध संदेश लिहा.",
};

export async function POST(req: NextRequest) {
  let lang: Language = "en";
  try {
    const body = (await req.json()) as { language?: Language };
    if (body?.language === "hi" || body?.language === "mr" || body?.language === "en") {
      lang = body.language;
    }

    const limited = enforceRateLimit(req, "assistant", 20, lang);
    if (limited) return limited;

    const parsed = AssistantSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: BAD_INPUT_MESSAGES[lang] },
        { status: 400 }
      );
    }

    const { mode, text, language } = parsed.data;

    if (mode === "intake") {
      const result = await extractProfileFromText(text, language);
      return NextResponse.json(result);
    }

    const qaResult = await answerWithRag(text, language);
    return NextResponse.json(qaResult);
  } catch {
    return NextResponse.json({
      extracted: {},
      confirmationPrompt: AI_FALLBACK_NOTICE[lang],
      answer: AI_FALLBACK_NOTICE[lang],
      citations: [],
      uncertain: true,
      fallback: true,
      fallbackNotice: AI_FALLBACK_NOTICE[lang],
    });
  }
}
