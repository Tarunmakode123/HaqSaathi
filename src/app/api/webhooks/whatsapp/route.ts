import { NextRequest, NextResponse } from "next/server";
import { answerWithRag } from "@/lib/gemini";

/**
 * WhatsApp Business Cloud API Webhook (Verification + Incoming Messages).
 */
export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get("hub.mode");
  const token = req.nextUrl.searchParams.get("hub.verify_token");
  const challenge = req.nextUrl.searchParams.get("hub.challenge");

  const expectedToken =
    process.env.WHATSAPP_VERIFY_TOKEN || "haqsaathi_verify_2026";

  if (mode === "subscribe" && token === expectedToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

export async function POST(req: NextRequest) {
  try {
    const payload = (await req.json()) as {
      entry?: Array<{
        changes?: Array<{
          value?: {
            messages?: Array<{
              from?: string;
              text?: { body?: string };
            }>;
          };
        }>;
      }>;
    };

    const msgText =
      payload.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.text?.body;

    if (!msgText) {
      return NextResponse.json({ status: "ignored" });
    }

    const reply = await answerWithRag(msgText, "hi");
    return NextResponse.json({
      status: "processed",
      reply: reply.answer,
      citations: reply.citations,
    });
  } catch {
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
}
