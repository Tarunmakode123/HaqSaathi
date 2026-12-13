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
import { STRINGS } from "@/i18n/strings";

export function Navbar() {
  const pathname = usePathname();
  const { language, setLanguage, speechNotice, setSpeechNotice } = useLanguage();

  const links = [
    { href: "/", label: STRINGS.nav_home[language], icon: Home },
    { href: "/letter", label: STRINGS.nav_letter[language], icon: FileText },
    { href: "/offline", label: STRINGS.nav_offline[language], icon: WifiOff },
    { href: "/track", label: STRINGS.nav_track[language], icon: SearchCheck },
    { href: "/csc", label: STRINGS.nav_csc[language], icon: Users },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-3 py-2.5 sm:px-4 sm:py-3">
          <div className="flex items-center justify-between gap-2">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-teal-700 text-base sm:text-lg font-bold text-white shadow-sm">
                ह
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
                    HaqSaathi
                  </span>
                  <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-teal-800 border border-teal-200">
                    {STRINGS.nav_ai_badge[language]}
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-500 leading-tight">
                  {STRINGS.nav_brand_sub[language]}
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 border border-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                {STRINGS.nav_privacy[language]}
              </span>

              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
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
                    className={`min-h-[36px] rounded-md px-2.5 py-1 transition ${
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

          {/* Desktop & Tablet top navigation */}
          <nav className="mt-3 hidden md:flex gap-1.5 overflow-x-auto pb-1">
            {links.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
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
                className="min-h-[32px] px-2 text-amber-800 hover:underline"
              >
                {STRINGS.common_ok[language]}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Mobile thumb-friendly bottom navigation bar */}
      <nav
        aria-label={STRINGS.nav_mobile_aria[language]}
        className="no-print fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden"
      >
        <div className="grid grid-cols-5">
          {links.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[60px] flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 text-[10px] font-semibold leading-tight text-center transition ${
                  active
                    ? "text-teal-700 bg-teal-50/70"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon className={`h-5 w-5 shrink-0 ${active ? "text-teal-700" : "text-slate-500"}`} />
                <span className="break-words">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
