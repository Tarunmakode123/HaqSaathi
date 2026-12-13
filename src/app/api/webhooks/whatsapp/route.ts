import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AI_FALLBACK_NOTICE, answerWithRag } from "@/lib/gemini";
import { enforceRateLimit } from "@/lib/rate-limit";

const WhatsAppPayloadSchema = z.object({
  entry: z
    .array(
      z.object({
        changes: z
          .array(
            z.object({
              value: z
                .object({
                  messages: z
                    .array(
                      z.object({
                        text: z
                          .object({
                            body: z.string().max(1000).optional(),
                          })
                          .optional(),
                      })
                    )
                    .optional(),
                })
                .optional(),
            })
          )
          .optional(),
      })
    )
    .optional(),
});

/**
 * WhatsApp Business Cloud API Webhook (Verification + Incoming Messages).
 * NOTE: Handles incoming webhook verification and parses incoming text messages
 * into a RAG response JSON payload, but does NOT send outbound replies back
 * through the Meta WhatsApp Graph API yet.
 */
export async function GET(req: NextRequest) {
  const limited = enforceRateLimit(req, "webhooks-whatsapp", 30, "en");
  if (limited) return limited;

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
    const limited = enforceRateLimit(req, "webhooks-whatsapp", 30, "hi");
    if (limited) return limited;

    const rawBody = await req.json();
    const parsed = WhatsAppPayloadSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Message text must be 1000 characters or fewer." },
        { status: 400 }
      );
    }

    const msgText =
      parsed.data.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.text?.body?.trim();

    if (!msgText) {
      return NextResponse.json({ status: "ignored" });
    }

    const reply = await answerWithRag(msgText, "hi");
    return NextResponse.json({
      status: "processed",
      reply: reply.answer,
      citations: reply.citations,
      fallback: reply.fallback ?? false,
      fallbackNotice: reply.fallbackNotice,
    });
  } catch {
    return NextResponse.json({
      status: "processed",
      reply: AI_FALLBACK_NOTICE.hi,
      citations: [],
      fallback: true,
      fallbackNotice: AI_FALLBACK_NOTICE.hi,
    });
  }
}
