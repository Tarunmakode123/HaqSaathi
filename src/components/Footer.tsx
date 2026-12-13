"use client";

import { useLanguage } from "@/context/LanguageContext";
import { STRINGS } from "@/i18n/strings";

export function Footer() {
  const { language } = useLanguage();

  return (
    <footer className="no-print mt-8 border-t border-slate-200 bg-white py-6 pb-24 md:pb-6 text-center text-xs text-slate-500 px-4">
      <p className="font-medium text-slate-700">
        {STRINGS.footer_line1[language]}
      </p>
      <p className="mt-1">{STRINGS.footer_line2[language]}</p>
    </footer>
  );
}
