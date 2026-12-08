import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { explainGovernmentLetter } from "@/lib/gemini";

const LetterSchema = z.object({
  imageBase64: z.string().optional(),
  mimeType: z.string().optional(),
  pastedText: z.string().optional(),
  language: z.enum(["en", "hi", "mr"]).default("en"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = LetterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid letter payload" },
        { status: 400 }
      );
    }

    const result = await explainGovernmentLetter(parsed.data);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Failed to analyze letter" },
      { status: 500 }
    );
  }
}
