"use client";

import React, { useEffect, useState } from "react";
import { MessageSquare, PhoneCall, Printer, WifiOff } from "lucide-react";
import { DemoNotice } from "@/components/DemoNotice";
import { useLanguage } from "@/context/LanguageContext";
import { SCHEMES } from "@/data/schemes";
import { STRINGS } from "@/i18n/strings";
import { Scheme } from "@/types/haqsaathi";

export default function OfflinePage() {
  const { language } = useLanguage();
  const [smsInput, setSmsInput] = useState("ELIGIBLE 64 F WIDOW");
  const [smsLog, setSmsLog] = useState<Array<{ from: "user" | "bot"; text: string }>>([]);
  const [sending, setSending] = useState(false);
  const [savedPack, setSavedPack] = useState<{
    savedAt: string;
    schemes: Scheme[];
  } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("haqsaathi_offline_pack");
      if (raw) {
        setSavedPack(JSON.parse(raw));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const sendSms = async (cmd?: string) => {
    const text = (cmd ?? smsInput).trim();
    if (!text) return;
    setSending(true);
    setSmsLog((prev) => [...prev, { from: "user", text }]);
    try {
      const res = await fetch("/api/webhooks/sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      setSmsLog((prev) => [
        ...prev,
        {
          from: "bot",
          text: data.reply || data.error || STRINGS.offline_sms_no_reply[language],
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const printableSchemes = SCHEMES.slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="no-print rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs space-y-2">
        <div className="flex items-start gap-2 text-teal-800">
          <WifiOff className="h-5 w-5 shrink-0 mt-1" />
          <h1 className="text-xl font-bold text-slate-900">
            {STRINGS.offline_title[language]}
          </h1>
        </div>
        <p className="text-sm text-slate-600">
          {STRINGS.offline_subtitle[language]}
        </p>
      </section>

      {/* Layer 1 & 2: SMS Simulator + Missed Call */}
      <div className="no-print grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 shrink-0 text-teal-700" />
            <h2 className="font-bold text-slate-900">
              {STRINGS.offline_sms_heading[language]}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              onClick={() => sendSms("ELIGIBLE 64 F WIDOW")}
              className="min-h-[36px] rounded-lg bg-slate-100 px-2.5 py-1.5 font-semibold hover:bg-slate-200"
            >
              {STRINGS.offline_sms_try_widow[language]}
            </button>
            <button
              type="button"
              onClick={() => sendSms("ELIGIBLE 40 M FARMER MH")}
              className="min-h-[36px] rounded-lg bg-slate-100 px-2.5 py-1.5 font-semibold hover:bg-slate-200"
            >
              {STRINGS.offline_sms_try_farmer[language]}
            </button>
            <button
              type="button"
              onClick={() => sendSms("STATUS HS-1042")}
              className="min-h-[36px] rounded-lg bg-slate-100 px-2.5 py-1.5 font-semibold hover:bg-slate-200"
            >
              {STRINGS.offline_sms_try_status[language]}
            </button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-inner">
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2 text-[11px] font-semibold text-slate-300">
              <span>HaqSaathi SMS</span>
              <span className="text-emerald-400">● Rules Engine Live</span>
            </div>
            <div className="h-56 overflow-y-auto p-4 space-y-2.5 text-xs">
              <div className="max-w-[85%] rounded-2xl rounded-tl-xs px-3.5 py-2.5 bg-slate-800 text-slate-100 break-words">
                {STRINGS.offline_sms_welcome[language]}
              </div>
              {smsLog.map((msg, i) => (
                <div
                  key={i}
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 break-words ${
                    msg.from === "user"
                      ? "ml-auto rounded-tr-xs bg-teal-600 text-white"
                      : "rounded-tl-xs bg-slate-800 text-slate-100"
                  }`}
                >
                  {msg.text}
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendSms();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={smsInput}
              onChange={(e) => setSmsInput(e.target.value)}
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
              placeholder={STRINGS.offline_sms_placeholder[language]}
            />
            <button
              type="submit"
              disabled={sending}
              className="min-h-[44px] rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              {STRINGS.offline_sms_send[language]}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <PhoneCall className="h-5 w-5 shrink-0 text-teal-700" />
            <h2 className="font-bold text-slate-900">
              {STRINGS.offline_missed_heading[language]}
            </h2>
          </div>

          <div className="rounded-xl bg-teal-50 border border-teal-200 p-4 text-sm text-teal-900 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">
                {STRINGS.offline_missed_flow_title[language]}
              </p>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                {STRINGS.offline_demo_badge[language]}
              </span>
            </div>
            <DemoNotice messages={STRINGS.offline_missed_notice} />
            <p className="text-xs space-y-1">
              <span className="block">{STRINGS.offline_missed_step1[language]}</span>
              <span className="block">{STRINGS.offline_missed_step2[language]}</span>
              <span className="block">{STRINGS.offline_missed_step3[language]}</span>
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-2">
            <h3 className="text-sm font-bold text-slate-900">
              {STRINGS.offline_saved_heading[language]}
            </h3>
            {savedPack ? (
              <div className="space-y-2 text-xs">
                <p className="text-emerald-700 font-semibold">
                  {STRINGS.offline_saved_count_prefix[language]}{" "}
                  {savedPack.schemes.length}{" "}
                  {STRINGS.offline_saved_count_middle[language]}{" "}
                  {new Date(savedPack.savedAt).toLocaleDateString()}
                </p>
                <ul className="list-disc pl-4 space-y-1 text-slate-700">
                  {savedPack.schemes.map((s) => (
                    <li key={s.id}>{s.name[language]}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                {STRINGS.offline_saved_empty[language]}
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Layer 3: Printable One-Page Scheme Cards */}
      <section className="space-y-4">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {STRINGS.offline_print_heading[language]}
            </h2>
            <p className="text-xs text-slate-500">
              {STRINGS.offline_print_sub[language]}
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Printer className="h-4 w-4" />
            {STRINGS.offline_print_btn[language]}
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {printableSchemes.map((s) => (
            <div
              key={s.id}
              className="print-card rounded-2xl border border-slate-200 bg-white p-5 space-y-2 text-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase text-teal-700">
                  {s.level} • {s.category}
                </span>
                <span className="text-xs text-slate-400">
                  {STRINGS.offline_card_verified[language]} {s.lastVerified}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900">
                {s.name[language]}
              </h3>
              <p className="text-slate-700">{s.benefitSummary[language]}</p>
              <p className="text-xs text-slate-600">
                <strong>{STRINGS.offline_card_docs[language]}</strong>{" "}
                {s.documentsRequired[language].join(", ")}
              </p>
              <p className="text-xs text-slate-600">
                <strong>{STRINGS.offline_card_apply[language]}</strong>{" "}
                {s.whereToApply[language]}
              </p>
              <p className="text-[11px] text-slate-500 break-all">
                {STRINGS.offline_card_source[language]} {s.officialUrl} •{" "}
                {STRINGS.offline_card_free[language]}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
