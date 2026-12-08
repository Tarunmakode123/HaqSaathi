import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createCscHandoff,
  getDistrictAwarenessStats,
  listCscHandoffs,
} from "@/lib/supabase";
import { scanAndSanitizePii } from "@/lib/pii-guard";

const HandoffSchema = z.object({
  language: z.enum(["en", "hi", "mr"]).default("en"),
  state: z.string().min(1),
  district: z.string().min(1),
  reason: z.string().min(3).max(500),
  profileSummary: z.object({
    ageBand: z.string(),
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
    incomeBand: z.string(),
    maritalStatus: z.enum(["single", "married", "widowed", "divorced"]),
    hasDisability: z.boolean(),
  }),
  candidateSchemes: z.array(z.string()),
});

export async function GET() {
  const [handoffs, districtStats] = await Promise.all([
    listCscHandoffs(),
    getDistrictAwarenessStats(),
  ]);
  return NextResponse.json({ handoffs, districtStats });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = HandoffSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid handoff payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const sanitizedReason = scanAndSanitizePii(parsed.data.reason).sanitizedText;
    const record = await createCscHandoff({
      ...parsed.data,
      reason: sanitizedReason,
    });

    return NextResponse.json({ handoff: record }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create CSC handoff" },
      { status: 500 }
    );
  }
}
