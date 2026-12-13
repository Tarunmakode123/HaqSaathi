import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";
import { transcribeWithSarvam } from "@/lib/speech";
import { Language } from "@/types/haqsaathi";

const MAX_AUDIO_BYTES = 5 * 1024 * 1024; // 5 MB

const ERROR_MESSAGES: Record<Language, { missing: string; tooLarge: string }> = {
  en: {
    missing: "Audio file is required.",
    tooLarge: "Audio file must be 5 MB or smaller.",
  },
  hi: {
    missing: "ऑडियो फ़ाइल आवश्यक है।",
    tooLarge: "ऑडियो फ़ाइल 5 MB से बड़ी नहीं होनी चाहिए।",
  },
  mr: {
    missing: "ऑडिओ फाइल आवश्यक आहे.",
    tooLarge: "ऑडिओ फाइल 5 MB पेक्षा मोठी नसावी.",
  },
};

export async function POST(req: NextRequest) {
  let lang: Language = "hi";
  try {
    const formData = await req.formData();
    const rawLang = formData.get("language");
    if (rawLang === "en" || rawLang === "hi" || rawLang === "mr") {
      lang = rawLang;
    }

    const limited = enforceRateLimit(req, "speech-stt", 10, lang);
    if (limited) return limited;

    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: ERROR_MESSAGES[lang].missing },
        { status: 400 }
      );
    }

    if (file.size > MAX_AUDIO_BYTES) {
      return NextResponse.json(
        { error: ERROR_MESSAGES[lang].tooLarge },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const result = await transcribeWithSarvam({
      audioBuffer: Buffer.from(arrayBuffer),
      filename: file.name,
      mimeType: file.type,
      language: lang,
    });

    return NextResponse.json({
      ...result,
      fallback: result.provider === "fallback",
    });
  } catch {
    return NextResponse.json({
      transcript: "",
      provider: "fallback",
      languageCode: lang === "en" ? "en-IN" : lang === "mr" ? "mr-IN" : "hi-IN",
      fallback: true,
    });
  }
}
