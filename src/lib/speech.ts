import { Language } from "@/types/haqsaathi";

const SARVAM_LANG_CODE: Record<Language, string> = {
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
};

export interface SttResult {
  transcript: string;
  provider: "sarvam" | "bhashini" | "fallback";
  languageCode: string;
}

export interface TtsResult {
  audioBase64: string | null;
  mimeType: string;
  provider: "sarvam" | "browser-webspeech";
}

/**
 * Speech-to-Text via Sarvam AI (Saaras/Saarika) with clean fallback info.
 */
export async function transcribeWithSarvam(params: {
  audioBuffer: Buffer;
  filename: string;
  mimeType: string;
  language: Language;
}): Promise<SttResult> {
  const apiKey = process.env.SARVAM_API_KEY;
  const languageCode = SARVAM_LANG_CODE[params.language];

  if (!apiKey) {
    return {
      transcript: "",
      provider: "fallback",
      languageCode,
    };
  }

  try {
    const formData = new FormData();
    const blob = new Blob([new Uint8Array(params.audioBuffer)], {
      type: params.mimeType || "audio/webm",
    });
    formData.append("file", blob, params.filename || "voice.webm");
    formData.append("model", "saarika:v2");
    formData.append("language_code", languageCode);

    const res = await fetch("https://api.sarvam.ai/speech-to-text", {
      method: "POST",
      headers: {
        "api-subscription-key": apiKey,
      },
      body: formData,
    });

    if (!res.ok) {
      throw new Error(`Sarvam STT error: ${res.status}`);
    }

    const data = (await res.json()) as { transcript?: string };
    return {
      transcript: data.transcript ?? "",
      provider: "sarvam",
      languageCode,
    };
  } catch {
    return {
      transcript: "",
      provider: "fallback",
      languageCode,
    };
  }
}

/**
 * Text-to-Speech via Sarvam AI (Bulbul v2) with browser Web Speech fallback.
 */
export async function synthesizeWithSarvam(params: {
  text: string;
  language: Language;
}): Promise<TtsResult> {
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey || !params.text.trim()) {
    return {
      audioBase64: null,
      mimeType: "audio/wav",
      provider: "browser-webspeech",
    };
  }

  try {
    const res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey,
      },
      body: JSON.stringify({
        inputs: [params.text.slice(0, 500)],
        target_language_code: SARVAM_LANG_CODE[params.language],
        speaker: "anushka",
        model: "bulbul:v2",
        enable_preprocessing: true,
      }),
    });

    if (!res.ok) {
      throw new Error(`Sarvam TTS error: ${res.status}`);
    }

    const data = (await res.json()) as { audios?: string[] };
    const audioBase64 = data.audios?.[0] ?? null;

    return {
      audioBase64,
      mimeType: "audio/wav",
      provider: audioBase64 ? "sarvam" : "browser-webspeech",
    };
  } catch {
    return {
      audioBase64: null,
      mimeType: "audio/wav",
      provider: "browser-webspeech",
    };
  }
}
