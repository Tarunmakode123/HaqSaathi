import { NextResponse } from "next/server";
import { SCHEMES } from "@/data/schemes";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "HaqSaathi",
    schemesCount: SCHEMES.length,
    integrations: {
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      sarvamConfigured: Boolean(process.env.SARVAM_API_KEY),
      supabaseConfigured: Boolean(
        process.env.NEXT_PUBLIC_SUPABASE_URL &&
          (process.env.SUPABASE_SERVICE_ROLE_KEY ||
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
      ),
      whatsappConfigured: Boolean(process.env.WHATSAPP_ACCESS_TOKEN),
    },
    timestamp: new Date().toISOString(),
  });
}
