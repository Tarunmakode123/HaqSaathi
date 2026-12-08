import { NextRequest, NextResponse } from "next/server";
import {
  matchCitizenToSchemes,
  parseSmsEligibilityCommand,
} from "@/lib/rules-engine";
import { findApplicationById } from "@/lib/supabase";
import { Language } from "@/types/haqsaathi";

/**
 * Offline SMS Gateway Webhook (Twilio / MSG91 / Gupshup compatible + Web SMS Simulator).
 * Supports:
 *   ELIGIBLE 64 F WIDOW
 *   STATUS HS-1042
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { text?: string; language?: Language };
    const raw = (body.text ?? "").trim();
    const lang: Language = body.language ?? "en";

    if (!raw) {
      return NextResponse.json(
        {
          reply:
            "HaqSaathi SMS: Send 'ELIGIBLE <AGE> <M/F> <WIDOW/FARMER/STUDENT>' or 'STATUS <APP_ID>'. Free service.",
        },
        { status: 200 }
      );
    }

    const upper = raw.toUpperCase();

    if (upper.startsWith("STATUS")) {
      const appId = upper.replace(/^STATUS\s+/, "").trim();
      const record = await findApplicationById(appId);
      if (!record) {
        return NextResponse.json({
          reply: `HaqSaathi: Application '${appId}' not found. Try HS-1042, HS-2088, or visit your nearest CSC.`,
        });
      }
      const missing = record.missingDocument
        ? ` Missing: ${record.missingDocument[lang]}.`
        : "";
      return NextResponse.json({
        reply: `HaqSaathi [${record.applicationId}]: ${record.schemeName[lang]} | Stage: ${record.currentStage.toUpperCase()}.${missing} Next: ${record.nextAction[lang]}`,
      });
    }

    if (upper.startsWith("ELIGIBLE")) {
      const profile = parseSmsEligibilityCommand(raw);
      if (!profile) {
        return NextResponse.json({
          reply:
            "HaqSaathi: Format -> ELIGIBLE <AGE> <M/F> <WIDOW/FARMER/STUDENT/PWD>. Example: ELIGIBLE 64 F WIDOW",
        });
      }

      const matches = matchCitizenToSchemes(profile).slice(0, 4);
      if (matches.length === 0) {
        return NextResponse.json({
          reply:
            "HaqSaathi: No exact scheme matched via SMS. Please visit your nearest CSC for a free check.",
        });
      }

      const list = matches
        .map((m, idx) => `${idx + 1}. ${m.scheme.name[lang]}`)
        .join(" | ");
      const docs = matches[0].scheme.documentsRequired[lang].slice(0, 2).join(", ");

      return NextResponse.json({
        reply: `HaqSaathi (${matches.length} matches): ${list}. Key docs: ${docs}. Guidance only; never share Aadhaar/OTP by SMS.`,
      });
    }

    return NextResponse.json({
      reply:
        "HaqSaathi SMS Help: Reply 'ELIGIBLE 64 F WIDOW' to check schemes or 'STATUS HS-1042' to track your application.",
    });
  } catch {
    return NextResponse.json(
      { error: "SMS command failed" },
      { status: 500 }
    );
  }
}
