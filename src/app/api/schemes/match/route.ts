import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { matchCitizenToSchemes } from "@/lib/rules-engine";
import { CitizenProfile } from "@/types/haqsaathi";

const ProfileSchema = z.object({
  age: z.number().int().min(0).max(120),
  gender: z.enum(["male", "female", "other"]),
  state: z.string().min(1),
  district: z.string().optional().default("General"),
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
  annualIncomeInr: z.number().min(0),
  maritalStatus: z.enum(["single", "married", "widowed", "divorced"]),
  ownsLand: z.boolean(),
  landAcres: z.number().optional(),
  hasDisability: z.boolean(),
  disabilityPercent: z.number().optional(),
  isBpl: z.boolean().optional(),
  hasGirlChild: z.boolean().optional(),
  girlChildAge: z.number().optional(),
  isPregnantOrLactating: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = ProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid citizen profile", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const profile: CitizenProfile = parsed.data;
    const matches = matchCitizenToSchemes(profile);

    return NextResponse.json({
      matchedCount: matches.length,
      matches,
      disclaimer:
        "Guidance only based on official scheme rules. Final eligibility decision is made by the concerned government department.",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to evaluate eligibility" },
      { status: 500 }
    );
  }
}
