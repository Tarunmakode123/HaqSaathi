import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { recordErrorReport } from "@/lib/supabase";
import { scanAndSanitizePii } from "@/lib/pii-guard";

const ReportSchema = z.object({
  schemeId: z.string().optional(),
  language: z.enum(["en", "hi", "mr"]).default("en"),
  description: z.string().min(5).max(1000),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = ReportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid report" }, { status: 400 });
    }

    const cleanDesc = scanAndSanitizePii(parsed.data.description).sanitizedText;
    const saved = await recordErrorReport({
      schemeId: parsed.data.schemeId,
      language: parsed.data.language,
      description: cleanDesc,
    });

    return NextResponse.json({ report: saved }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit error report" },
      { status: 500 }
    );
  }
}
