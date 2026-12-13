import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { enforceRateLimit } from "@/lib/rate-limit";
import { synthesizeWithSarvam } from "@/lib/speech";
import { Language } from "@/types/haqsaathi";

const TtsSchema = z.object({
  text: z.string().trim().min(1).max(1000),
  language: z.enum(["en", "hi", "mr"]).default("hi"),
});

const BAD_INPUT_MESSAGES: Record<Language, string> = {
  en: "Text must be between 1 and 1000 characters.",
  hi: "टेक्स्ट 1 से 1000 अक्षरों के बीच होना चाहिए।",
  mr: "मजकूर 1 ते 1000 अक्षरांपर्यंत असावा.",
};

export async function POST(req: NextRequest) {
  let lang: Language = "hi";
  try {
    const body = (await req.json()) as { language?: Language };
    if (body?.language === "en" || body?.language === "hi" || body?.language === "mr") {
      lang = body.language;
    }

    const limited = enforceRateLimit(req, "speech-tts", 15, lang);
    if (limited) return limited;

    const parsed = TtsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: BAD_INPUT_MESSAGES[lang] },
        { status: 400 }
      );
    }

    const result = await synthesizeWithSarvam(parsed.data);
    return NextResponse.json({
      ...result,
      fallback: result.provider === "browser-webspeech",
    });
  } catch {
    return NextResponse.json({
      audioBase64: null,
      mimeType: "audio/wav",
      provider: "browser-webspeech",
      fallback: true,
    });
  }
}
