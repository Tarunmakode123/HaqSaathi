import { NextResponse } from "next/server";
import { SCHEMES } from "@/data/schemes";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "HaqSaathi",
    schemesCount: SCHEMES.length,
    configured: {
      gemini: Boolean(process.env.GEMINI_API_KEY),
      sarvam: Boolean(process.env.SARVAM_API_KEY),
      supabase: Boolean(
        process.env.NEXT_PUBLIC_SUPABASE_URL &&
          (process.env.SUPABASE_SERVICE_ROLE_KEY ||
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
      ),
      whatsapp: Boolean(process.env.WHATSAPP_ACCESS_TOKEN),
    },
    note: "Reports whether environment variables are configured, not live external service connectivity.",
    timestamp: new Date().toISOString(),
  });
}
