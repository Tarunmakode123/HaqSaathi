import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { synthesizeWithSarvam } from "@/lib/speech";

const TtsSchema = z.object({
  text: z.string().min(1).max(1000),
  language: z.enum(["en", "hi", "mr"]).default("hi"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = TtsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid TTS input" }, { status: 400 });
    }

    const result = await synthesizeWithSarvam(parsed.data);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Speech synthesis failed" },
      { status: 500 }
    );
  }
}
