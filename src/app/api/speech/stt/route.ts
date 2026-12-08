import { NextRequest, NextResponse } from "next/server";
import { transcribeWithSarvam } from "@/lib/speech";
import { Language } from "@/types/haqsaathi";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const language = (formData.get("language") as Language) || "hi";

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Audio file is required" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const result = await transcribeWithSarvam({
      audioBuffer: Buffer.from(arrayBuffer),
      filename: file.name,
      mimeType: file.type,
      language,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Speech transcription failed" },
      { status: 500 }
    );
  }
}
