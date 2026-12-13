"use client";

import React from "react";
import { Info } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { Language } from "@/types/haqsaathi";

interface DemoNoticeProps {
  messages: Record<Language, string>;
  className?: string;
}

export function DemoNotice({ messages, className = "" }: DemoNoticeProps) {
  const { language } = useLanguage();

  return (
    <div
      className={`flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900 ${className}`}
    >
      <Info className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
      <span>{messages[language]}</span>
    </div>
  );
}
