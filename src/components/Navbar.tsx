"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  Home,
  SearchCheck,
  ShieldCheck,
  Users,
  WifiOff,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { Language } from "@/types/haqsaathi";

const NAV_LABELS: Record<
  Language,
  {
    brandSub: string;
    home: string;
    letter: string;
    offline: string;
    track: string;
    csc: string;
    privacy: string;
  }
> = {
  en: {
    brandSub: "Companion for Your Rights",
    home: "Check Schemes",
    letter: "Explain Letter",
    offline: "Offline & SMS",
    track: "Track Status",
    csc: "CSC Help",
    privacy: "No Aadhaar / Bank / OTP",
  },
  hi: {
    brandSub: "आपके अधिकारों का साथी",
    home: "योजना जांचें",
    letter: "पत्र समझें",
    offline: "ऑफलाइन / SMS",
    track: "स्थिति देखें",
    csc: "CSC सहायता",
    privacy: "आधार / बैंक / OTP नहीं",
  },
  mr: {
    brandSub: "तुमच्या हक्कांचा सोबती",
    home: "योजना तपासा",
    letter: "पत्र समजून घ्या",
    offline: "ऑफलाइन / SMS",
    track: "स्थिती पहा",
    csc: "CSC मदत",
    privacy: "आधार / बँक / OTP नाही",
  },
};

export function Navbar() {
  const pathname = usePathname();
  const { language, setLanguage, speechNotice, setSpeechNotice } = useLanguage();
  const t = NAV_LABELS[language];

  const links = [
    { href: "/", label: t.home, icon: Home },
    { href: "/letter", label: t.letter, icon: FileText },
    { href: "/offline", label: t.offline, icon: WifiOff },
    { href: "/track", label: t.track, icon: SearchCheck },
    { href: "/csc", label: t.csc, icon: Users },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-lg font-bold text-white shadow-sm">
              ह
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight text-slate-900">
                  HaqSaathi
                </span>
                <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800 border border-teal-200">
                  AI Guide
                </span>
              </div>
              <p className="text-xs text-slate-500">{t.brandSub}</p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 border border-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.privacy}
            </span>

            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-medium">
              {(
                [
                  { code: "hi", label: "हिंदी" },
                  { code: "mr", label: "मराठी" },
                  { code: "en", label: "EN" },
                ] as const
              ).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLanguage(item.code)}
                  className={`rounded-md px-2.5 py-1 transition ${
                    language === item.code
                      ? "bg-teal-700 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <nav className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
          {links.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? "bg-teal-700 text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        {speechNotice && (
          <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900">
            <span>{speechNotice}</span>
            <button
              type="button"
              onClick={() => setSpeechNotice("")}
              className="text-amber-800 hover:underline"
            >
              OK
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
