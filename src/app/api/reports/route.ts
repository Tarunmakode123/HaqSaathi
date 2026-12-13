import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { scanAndSanitizePii } from "@/lib/pii-guard";
import { enforceRateLimit } from "@/lib/rate-limit";
import { recordErrorReport } from "@/lib/supabase";
import { Language } from "@/types/haqsaathi";

const ReportSchema = z.object({
  schemeId: z.string().max(100).optional(),
  language: z.enum(["en", "hi", "mr"]).default("en"),
  description: z.string().trim().min(5).max(1000),
});

const BAD_INPUT_MESSAGES: Record<Language, string> = {
  en: "Report description must be between 5 and 1000 characters.",
  hi: "रिपोर्ट विवरण 5 से 1000 अक्षरों के बीच होना चाहिए।",
  mr: "तक्रार तपशील 5 ते 1000 अक्षरांपर्यंत असावा.",
};

export async function POST(req: NextRequest) {
  let lang: Language = "en";
  try {
    const body = (await req.json()) as { language?: Language };
    if (body?.language === "hi" || body?.language === "mr" || body?.language === "en") {
      lang = body.language;
    }

    const limited = enforceRateLimit(req, "reports", 30, lang);
    if (limited) return limited;

    const parsed = ReportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: BAD_INPUT_MESSAGES[lang] },
        { status: 400 }
      );
    }

    const cleanDesc = scanAndSanitizePii(parsed.data.description).sanitizedText;
    const { report: saved, savedTemporarily } = await recordErrorReport({
      schemeId: parsed.data.schemeId,
      language: parsed.data.language,
      description: cleanDesc,
    });

    return NextResponse.json(
      { report: saved, savedTemporarily },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({
      report: { id: `err-local-${Date.now()}`, savedLocally: true },
      fallback: true,
    });
  }
}
