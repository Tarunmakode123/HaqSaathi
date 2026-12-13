"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Language } from "@/types/haqsaathi";

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  speakText: (text: string) => Promise<void>;
  isSpeaking: boolean;
  speechNotice: string;
  setSpeechNotice: (msg: string) => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

const BROWSER_LANG: Record<Language, string> = {
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("hi");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechNotice, setSpeechNotice] = useState("");

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem("haqsaathi_lang", lang);
    } catch {
      // Ignore storage errors
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
    }
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem("haqsaathi_lang");
      if (saved === "en" || saved === "hi" || saved === "mr") {
        setLanguageState(saved);
        document.documentElement.lang = saved;
      } else {
        document.documentElement.lang = "hi";
      }
    } catch {
      if (typeof document !== "undefined") {
        document.documentElement.lang = "hi";
      }
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  const speakText = async (text: string) => {
    if (!text.trim()) return;
    setIsSpeaking(true);

    try {
      const res = await fetch("/api/speech/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language }),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          audioBase64: string | null;
          mimeType: string;
          fallbackNotice?: string;
        };
        if (data.fallbackNotice) {
          setSpeechNotice(data.fallbackNotice);
        } else {
          setSpeechNotice("");
        }
        if (data.audioBase64) {
          const audio = new Audio(
            `data:${data.mimeType};base64,${data.audioBase64}`
          );
          audio.onended = () => setIsSpeaking(false);
          audio.onerror = () => setIsSpeaking(false);
          await audio.play();
          return;
        }
      }
    } catch {
      // Fallback to browser Web Speech API
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = BROWSER_LANG[language];
      utterance.rate = 0.95;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setIsSpeaking(false);
    }
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        speakText,
        isSpeaking,
        speechNotice,
        setSpeechNotice,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
