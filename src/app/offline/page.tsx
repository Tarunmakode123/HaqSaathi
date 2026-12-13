"use client";

import React, { useEffect, useState } from "react";
import { MessageSquare, PhoneCall, Printer, WifiOff } from "lucide-react";
import { DemoNotice } from "@/components/DemoNotice";
import { useLanguage } from "@/context/LanguageContext";

const MISSED_CALL_NOTICE = {
  en: "Planned feature: 1800-XXX-HAQ1 is a demo number, not live yet.",
  hi: "योजनाबद्ध सुविधा: 1800-XXX-HAQ1 एक डेमो नंबर है, अभी लाइव नहीं है।",
  mr: "नियोजित सुविधा: 1800-XXX-HAQ1 हा डेमो नंबर आहे, सध्या थेट सुरू नाही.",
};
import { SCHEMES } from "@/data/schemes";
import { Scheme } from "@/types/haqsaathi";

export default function OfflinePage() {
  const { language } = useLanguage();
  const [smsInput, setSmsInput] = useState("ELIGIBLE 64 F WIDOW");
  const [smsLog, setSmsLog] = useState<Array<{ from: "user" | "bot"; text: string }>>([
    {
      from: "bot",
      text: "HaqSaathi SMS Gateway Ready. Try 'ELIGIBLE 64 F WIDOW' or 'STATUS HS-1042'.",
    },
  ]);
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
      const data = (await res.json()) as { reply?: string };
      setSmsLog((prev) => [
        ...prev,
        { from: "bot", text: data.reply || "No reply" },
      ]);
    } finally {
      setSending(false);
    }
  };

  const printableSchemes = SCHEMES.slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="no-print rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-2">
        <div className="flex items-center gap-2 text-teal-800">
          <WifiOff className="h-5 w-5" />
          <h1 className="text-xl font-bold text-slate-900">
            Offline & Feature-Phone Access (4-Layer Reach)
          </h1>
        </div>
        <p className="text-sm text-slate-600">
          Built for citizens with basic phones or patchy internet: live SMS commands, missed-call voice callback, printable one-page scheme cards, and PWA offline saved packs.
        </p>
      </section>

      {/* Layer 1 & 2: SMS Simulator + Missed Call */}
      <div className="no-print grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-teal-700" />
            <h2 className="font-bold text-slate-900">
              Live SMS Gateway Simulator (/api/webhooks/sms)
            </h2>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              onClick={() => sendSms("ELIGIBLE 64 F WIDOW")}
              className="rounded-lg bg-slate-100 px-2.5 py-1.5 font-semibold hover:bg-slate-200"
            >
              Try: ELIGIBLE 64 F WIDOW
            </button>
            <button
              type="button"
              onClick={() => sendSms("ELIGIBLE 40 M FARMER MH")}
              className="rounded-lg bg-slate-100 px-2.5 py-1.5 font-semibold hover:bg-slate-200"
            >
              Try: ELIGIBLE 40 M FARMER MH
            </button>
            <button
              type="button"
              onClick={() => sendSms("STATUS HS-1042")}
              className="rounded-lg bg-slate-100 px-2.5 py-1.5 font-semibold hover:bg-slate-200"
            >
              Try: STATUS HS-1042
            </button>
          </div>

          <div className="h-56 overflow-y-auto rounded-xl bg-slate-900 p-4 space-y-2.5 text-xs">
            {smsLog.map((msg, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-xl px-3 py-2 ${
                  msg.from === "user"
                    ? "ml-auto bg-teal-600 text-white"
                    : "bg-slate-800 text-slate-100"
                }`}
              >
                {msg.text}
              </div>
            ))}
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
              placeholder="Type SMS command..."
            />
            <button
              type="submit"
              disabled={sending}
              className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Send
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <PhoneCall className="h-5 w-5 text-teal-700" />
            <h2 className="font-bold text-slate-900">
              Toll-Free Missed Call + Saved Offline Pack
            </h2>
          </div>

          <div className="rounded-xl bg-teal-50 border border-teal-200 p-4 text-sm text-teal-900 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">Toll-Free Missed Call Flow (Planned)</p>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                Demo number, not live yet
              </span>
            </div>
            <DemoNotice messages={MISSED_CALL_NOTICE} />
            <p className="text-xs">
              1. Citizen gives a missed call to <strong>1800-XXX-HAQ1</strong> (Demo number, not live yet).
              <br />
              2. Planned: Automated IVR calls back in Hindi / Marathi.
              <br />
              3. Planned: Asks 6–8 voice questions using the same rules engine & sends scheme summary via SMS.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-2">
            <h3 className="text-sm font-bold text-slate-900">
              Saved Offline Scheme Pack (Device Storage / PWA)
            </h3>
            {savedPack ? (
              <div className="space-y-2 text-xs">
                <p className="text-emerald-700 font-semibold">
                  Saved {savedPack.schemes.length} schemes on{" "}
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
                No pack saved yet. Go to <strong>Check Schemes</strong> and click{" "}
                <strong>Save Offline Pack</strong> to store your matched schemes for offline viewing.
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
              Printable One-Page Scheme Cards (CSCs, Panchayats, Anganwadis)
            </h2>
            <p className="text-xs text-slate-500">
              Clean print layout with official source and last-verified date.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Printer className="h-4 w-4" />
            Print Scheme Cards
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {printableSchemes.map((s) => (
            <div
              key={s.id}
              className="print-card rounded-2xl border border-slate-200 bg-white p-5 space-y-2 text-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-teal-700">
                  {s.level} • {s.category}
                </span>
                <span className="text-xs text-slate-400">
                  Verified: {s.lastVerified}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900">
                {s.name[language]}
              </h3>
              <p className="text-slate-700">{s.benefitSummary[language]}</p>
              <p className="text-xs text-slate-600">
                <strong>Documents:</strong> {s.documentsRequired[language].join(", ")}
              </p>
              <p className="text-xs text-slate-600">
                <strong>Apply at:</strong> {s.whereToApply[language]}
              </p>
              <p className="text-[11px] text-slate-500">
                Official Source: {s.officialUrl} • Free Service (HaqSaathi)
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
