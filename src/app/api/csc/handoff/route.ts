import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { scanAndSanitizePii } from "@/lib/pii-guard";
import { enforceRateLimit } from "@/lib/rate-limit";
import {
  createCscHandoff,
  getDistrictAwarenessStats,
  listCscHandoffs,
} from "@/lib/supabase";
import { Language } from "@/types/haqsaathi";

const HandoffSchema = z.object({
  language: z.enum(["en", "hi", "mr"]).default("en"),
  state: z.string().trim().min(1).max(100),
  district: z.string().trim().min(1).max(100),
  reason: z.string().trim().min(3).max(1000),
  profileSummary: z.object({
    ageBand: z.string().max(40),
    gender: z.enum(["male", "female", "other"]),
    occupation: z.enum([
      "farmer",
      "daily_wage",
      "artisan",
      "student",
      "street_vendor",
      "self_employed",
      "unemployed",
      "homemaker",
      "retired",
    ]),
    incomeBand: z.string().max(80),
    maritalStatus: z.enum(["single", "married", "widowed", "divorced"]),
    hasDisability: z.boolean(),
  }),
  candidateSchemes: z.array(z.string().max(100)).max(30),
});

const BAD_INPUT_MESSAGES: Record<Language, string> = {
  en: "Please provide valid state, district, and reason (3 to 1000 characters).",
  hi: "कृपया मान्य राज्य, जिला और कारण (3 से 1000 अक्षर) भरें।",
  mr: "कृपया वैध राज्य, जिल्हा आणि कारण (3 ते 1000 अक्षरे) द्या.",
};

export async function GET(req: NextRequest) {
  const limited = enforceRateLimit(req, "csc-handoff", 30, "en");
  if (limited) return limited;

  try {
    const [handoffs, districtStats] = await Promise.all([
      listCscHandoffs(),
      getDistrictAwarenessStats(),
    ]);
    return NextResponse.json({ handoffs, districtStats });
  } catch {
    return NextResponse.json({ handoffs: [], districtStats: [], fallback: true });
  }
}

export async function POST(req: NextRequest) {
  let lang: Language = "en";
  try {
    const body = (await req.json()) as { language?: Language };
    if (body?.language === "hi" || body?.language === "mr" || body?.language === "en") {
      lang = body.language;
    }

    const limited = enforceRateLimit(req, "csc-handoff", 30, lang);
    if (limited) return limited;

    const parsed = HandoffSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: BAD_INPUT_MESSAGES[lang] },
        { status: 400 }
      );
    }

    const sanitizedReason = scanAndSanitizePii(parsed.data.reason).sanitizedText;
    const { handoff: record, savedTemporarily } = await createCscHandoff({
      ...parsed.data,
      reason: sanitizedReason,
    });

    return NextResponse.json(
      { handoff: record, savedTemporarily },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create CSC handoff right now. Please try again." },
      { status: 400 }
    );
  }
}
