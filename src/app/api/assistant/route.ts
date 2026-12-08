import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { answerWithRag, extractProfileFromText } from "@/lib/gemini";

const AssistantSchema = z.object({
  mode: z.enum(["intake", "qa"]),
  text: z.string().min(1).max(2000),
  language: z.enum(["en", "hi", "mr"]).default("en"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = AssistantSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { mode, text, language } = parsed.data;

    if (mode === "intake") {
      const result = await extractProfileFromText(text, language);
      return NextResponse.json(result);
    }

    const qaResult = await answerWithRag(text, language);
    return NextResponse.json(qaResult);
  } catch {
    return NextResponse.json(
      { error: "Assistant processing failed" },
      { status: 500 }
    );
  }
}
