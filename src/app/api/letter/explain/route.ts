import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AI_FALLBACK_NOTICE, explainGovernmentLetter } from "@/lib/gemini";
import { enforceRateLimit } from "@/lib/rate-limit";
import { Language } from "@/types/haqsaathi";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png"]);

const LetterSchema = z.object({
  imageBase64: z.string().optional(),
  mimeType: z.string().optional(),
  pastedText: z.string().max(1000).optional(),
  language: z.enum(["en", "hi", "mr"]).default("en"),
});

const VALIDATION_MESSAGES: Record<
  Language,
  { invalid: string; imageType: string; imageSize: string; textSize: string }
> = {
  en: {
    invalid: "Please upload a letter photo (JPG/PNG) or paste letter text (up to 1000 characters).",
    imageType: "Only JPG (image/jpeg) and PNG (image/png) images are supported.",
    imageSize: "Uploaded letter image must be 4 MB or smaller.",
    textSize: "Pasted letter text must be 1000 characters or fewer.",
  },
  hi: {
    invalid: "कृपया पत्र की फोटो (JPG/PNG) अपलोड करें या पत्र का टेक्स्ट (1000 अक्षरों तक) लिखें।",
    imageType: "केवल JPG (image/jpeg) और PNG (image/png) फोटो ही मान्य हैं।",
    imageSize: "अपलोड की गई पत्र की फोटो 4 MB से अधिक नहीं होनी चाहिए।",
    textSize: "पत्र का टेक्स्ट 1000 अक्षरों से अधिक नहीं होना चाहिए।",
  },
  mr: {
    invalid: "कृपया पत्राचा फोटो (JPG/PNG) अपलोड करा किंवा पत्राचा मजकूर (1000 अक्षरांपर्यंत) द्या.",
    imageType: "फक्त JPG (image/jpeg) आणि PNG (image/png) फोटोच स्वीकारले जातात.",
    imageSize: "अपलोड केलेल्या पत्राचा फोटो 4 MB पेक्षा मोठा नसावा.",
    textSize: "पत्राचा मजकूर 1000 अक्षरांपेक्षा जास्त नसावा.",
  },
};

export async function POST(req: NextRequest) {
  let lang: Language = "en";
  try {
    const body = (await req.json()) as {
      language?: Language;
      pastedText?: string;
      imageBase64?: string;
      mimeType?: string;
    };
    if (body?.language === "hi" || body?.language === "mr" || body?.language === "en") {
      lang = body.language;
    }

    const limited = enforceRateLimit(req, "letter-explain", 6, lang);
    if (limited) return limited;

    if (typeof body?.pastedText === "string" && body.pastedText.length > 1000) {
      return NextResponse.json(
        { error: VALIDATION_MESSAGES[lang].textSize },
        { status: 400 }
      );
    }

    if (body?.imageBase64) {
      if (!body.mimeType || !ALLOWED_MIME_TYPES.has(body.mimeType)) {
        return NextResponse.json(
          { error: VALIDATION_MESSAGES[lang].imageType },
          { status: 400 }
        );
      }
      const byteLength = Buffer.from(body.imageBase64, "base64").byteLength;
      if (byteLength > MAX_IMAGE_BYTES) {
        return NextResponse.json(
          { error: VALIDATION_MESSAGES[lang].imageSize },
          { status: 400 }
        );
      }
    }

    const parsed = LetterSchema.safeParse(body);
    if (!parsed.success || (!parsed.data.imageBase64 && !parsed.data.pastedText?.trim())) {
      return NextResponse.json(
        { error: VALIDATION_MESSAGES[lang].invalid },
        { status: 400 }
      );
    }

    const result = await explainGovernmentLetter(parsed.data);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({
      summary: AI_FALLBACK_NOTICE[lang],
      letterType: "Government Notice",
      keyReason: "Manual verification recommended at nearest CSC",
      missingDocuments: [],
      nextSteps: [
        "Visit your nearest Common Service Centre (CSC) or Gram Panchayat with the letter.",
      ],
      deadline: "Within 15 days",
      suggestCscHandoff: true,
      disclaimer:
        "Guidance only. Final eligibility decision rests with the government department.",
      fallback: true,
      fallbackNotice: AI_FALLBACK_NOTICE[lang],
    });
  }
}
