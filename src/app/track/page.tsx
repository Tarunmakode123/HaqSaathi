"use client";

import React, { useState } from "react";
import { AlertTriangle, Bell, CheckCircle2, SearchCheck } from "lucide-react";
import { DemoNotice } from "@/components/DemoNotice";
import { useLanguage } from "@/context/LanguageContext";
import { SpeakButton } from "@/components/VoiceRecorderButton";
import { STRINGS } from "@/i18n/strings";
import { ApplicationRecord, ApplicationStage } from "@/types/haqsaathi";

export default function TrackStatusPage() {
  const { language, speakText } = useLanguage();
  const [appId, setAppId] = useState("HS-1042");
  const [record, setRecord] = useState<ApplicationRecord | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [reminderOptIn, setReminderOptIn] = useState(false);

  const stages: Array<{ key: ApplicationStage; label: string }> = [
    { key: "submitted", label: STRINGS.track_stage_submitted[language] },
    { key: "docs_received", label: STRINGS.track_stage_docs_received[language] },
    { key: "docs_verified", label: STRINGS.track_stage_docs_verified[language] },
    { key: "under_review", label: STRINGS.track_stage_under_review[language] },
    { key: "approved", label: STRINGS.track_stage_approved[language] },
    { key: "payment_started", label: STRINGS.track_stage_payment_started[language] },
  ];

  const handleLookup = async (idToFetch?: string) => {
    const query = (idToFetch ?? appId).trim();
    if (!query) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/status?id=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (!res.ok) {
        setRecord(null);
        setError(STRINGS.track_not_found[language]);
      } else {
        setRecord(data.application);
        setReminderOptIn(data.application.reminderConsent);
        const voiceMsg = `${data.application.schemeName[language]}. ${data.application.nextAction[language]}`;
        speakText(voiceMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const currentIndex = record
    ? stages.findIndex((s) => s.key === record.currentStage)
    : -1;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-start gap-2.5">
          <SearchCheck className="h-6 w-6 shrink-0 text-teal-700 mt-0.5" />
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {STRINGS.track_title[language]}
            </h1>
            <p className="text-sm text-slate-600">
              {STRINGS.track_subtitle[language]}
            </p>
          </div>
        </div>

        <DemoNotice messages={STRINGS.track_demo_notice} />

        <div className="flex flex-wrap gap-2 text-xs">
          {["HS-1042", "HS-2088", "HS-3190"].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setAppId(sample);
                handleLookup(sample);
              }}
              className="min-h-[36px] rounded-lg bg-slate-100 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-200"
            >
              {STRINGS.track_sample_prefix[language]} {sample}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLookup();
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            type="text"
            value={appId}
            onChange={(e) => setAppId(e.target.value)}
            placeholder={STRINGS.track_input_placeholder[language]}
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase"
          />
          <button
            type="submit"
            disabled={loading}
            className="min-h-[44px] rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
          >
            {loading ? STRINGS.track_loading[language] : STRINGS.track_btn[language]}
          </button>
        </form>

        {error && (
          <p className="text-sm font-medium text-rose-700">{error}</p>
        )}
      </div>

      {record && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-teal-700">
                {record.applicationId} • {record.district}, {record.state}
              </span>
              <h2 className="text-lg font-bold text-slate-900">
                {record.schemeName[language]}
              </h2>
            </div>
            <SpeakButton
              text={`${record.schemeName[language]}. ${record.nextAction[language]}`}
            />
          </div>

          {/* 6-step Progress Line */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
            {stages.map((stage, idx) => {
              const completed = idx <= currentIndex;
              const isCurrent = idx === currentIndex;
              return (
                <div
                  key={stage.key}
                  className={`rounded-xl border p-3 text-center text-xs font-semibold transition ${
                    isCurrent
                      ? "border-teal-600 bg-teal-50 text-teal-950 ring-2 ring-teal-200 shadow-xs"
                      : completed
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : "border-slate-200 bg-slate-50 text-slate-400"
                  }`}
                >
                  <div className="mb-1.5 flex justify-center">
                    <CheckCircle2
                      className={`h-5 w-5 ${
                        isCurrent
                          ? "text-teal-700"
                          : completed
                          ? "text-emerald-600"
                          : "text-slate-300"
                      }`}
                    />
                  </div>
                  <div className="text-[10px] uppercase tracking-wider opacity-70 mb-0.5">
                    0{idx + 1}
                  </div>
                  {stage.label}
                </div>
              );
            })}
          </div>

          {record.missingDocument && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
              <div>
                <strong>{STRINGS.track_missing_doc[language]}</strong>{" "}
                {record.missingDocument[language]}
              </div>
            </div>
          )}

          <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-800">
            <strong>{STRINGS.track_next_action[language]}</strong>{" "}
            {record.nextAction[language]}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span>
              {STRINGS.track_source[language]} {record.sourceChannel}
            </span>
            <label className="inline-flex items-center gap-2 font-medium text-slate-400 cursor-not-allowed">
              <input
                type="checkbox"
                checked={reminderOptIn}
                disabled
                className="rounded border-slate-300 text-slate-400"
              />
              <Bell className="h-3.5 w-3.5 text-slate-400" />
              {STRINGS.track_reminder_demo[language]}
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
