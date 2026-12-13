"use client";

import React, { useRef, useState } from "react";
import { Mic, Square, Volume2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { Language } from "@/types/haqsaathi";

interface VoiceRecorderButtonProps {
  onTranscript: (text: string) => void;
}

const LABELS: Record<Language, { start: string; stop: string; listening: string }> = {
  en: { start: "Speak Now", stop: "Stop", listening: "Listening..." },
  hi: { start: "बोलकर बताएं", stop: "रुकें", listening: "सुन रहा हूँ..." },
  mr: { start: "बोलून सांगा", stop: "थांबा", listening: "ऐकत आहे..." },
};

const SPEECH_LANG: Record<Language, string> = {
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
};

export function VoiceRecorderButton({ onTranscript }: VoiceRecorderButtonProps) {
  const { language, setSpeechNotice } = useLanguage();
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const t = LABELS[language];

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        setProcessing(true);
        try {
          const blob = new Blob(chunksRef.current, { type: "audio/webm" });
          const formData = new FormData();
          formData.append("file", blob, "voice.webm");
          formData.append("language", language);

          const res = await fetch("/api/speech/stt", {
            method: "POST",
            body: formData,
          });
          if (res.ok) {
            const data = (await res.json()) as {
              transcript?: string;
              fallbackNotice?: string;
            };
            if (data.fallbackNotice) {
              setSpeechNotice(data.fallbackNotice);
            } else {
              setSpeechNotice("");
            }
            if (data.transcript && data.transcript.trim()) {
              onTranscript(data.transcript.trim());
              setProcessing(false);
              return;
            }
          }
        } catch {
          // Fall back to Web Speech API hint
        }
        setProcessing(false);
        tryWebSpeechFallback();
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      tryWebSpeechFallback();
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const tryWebSpeechFallback = () => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown })
        .webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition() as {
      lang: string;
      interimResults: boolean;
      onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      start: () => void;
    };
    recognition.lang = SPEECH_LANG[language];
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) onTranscript(transcript);
    };
    recognition.onerror = () => undefined;
    recognition.start();
  };

  return (
    <button
      type="button"
      onClick={recording ? stopRecording : startRecording}
      disabled={processing}
      className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition shadow-sm ${
        recording
          ? "bg-rose-600 text-white animate-pulse hover:bg-rose-700"
          : "bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-60"
      }`}
    >
      {recording ? (
        <>
          <Square className="h-4 w-4" />
          {t.stop} ({t.listening})
        </>
      ) : (
        <>
          <Mic className="h-4 w-4" />
          {processing ? "..." : t.start}
        </>
      )}
    </button>
  );
}

export function SpeakButton({
  text,
  label,
}: {
  text: string;
  label?: string;
}) {
  const { speakText, isSpeaking, language } = useLanguage();
  const defaultLabel =
    language === "hi" ? "सुनें" : language === "mr" ? "ऐका" : "Listen";

  return (
    <button
      type="button"
      onClick={() => speakText(text)}
      disabled={isSpeaking}
      className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100 transition disabled:opacity-60"
    >
      <Volume2 className="h-3.5 w-3.5" />
      {label || defaultLabel}
    </button>
  );
}
