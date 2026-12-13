"use client";

import React, { useState } from "react";
import { AlertTriangle, Bell, CheckCircle2, SearchCheck } from "lucide-react";
import { DemoNotice } from "@/components/DemoNotice";
import { useLanguage } from "@/context/LanguageContext";
import { SpeakButton } from "@/components/VoiceRecorderButton";
import { ApplicationRecord, ApplicationStage } from "@/types/haqsaathi";

const STAGES: Array<{ key: ApplicationStage; label: string }> = [
  { key: "submitted", label: "Submitted" },
  { key: "docs_received", label: "Docs Received" },
  { key: "docs_verified", label: "Docs Verified" },
  { key: "under_review", label: "Under Review" },
  { key: "approved", label: "Approved" },
  { key: "payment_started", label: "Payment Started" },
];

const TRACK_DEMO_NOTICE = {
  en: "Sample applications for demonstration. Real status would come from official government channels.",
  hi: "डेमो के लिए नमूना आवेदन। वास्तविक स्थिति आधिकारिक सरकारी पोर्टल से आएगी।",
  mr: "डेमोसाठी नमुना अर्ज. खरी स्थिती अधिकृत सरकारी पोर्टलवरून येईल.",
};

const REMINDER_DEMO_LABEL = {
  en: "Demo: reminders are not sent yet",
  hi: "डेमो: अभी रिमाइंडर नहीं भेजे जाते",
  mr: "डेमो: सध्या स्मरणपत्रे पाठवली जात नाहीत",
};

export default function TrackStatusPage() {
  const { language, speakText } = useLanguage();
  const [appId, setAppId] = useState("HS-1042");
  const [record, setRecord] = useState<ApplicationRecord | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [reminderOptIn, setReminderOptIn] = useState(false);

  const handleLookup = async (idToFetch?: string) => {
    const query = (idToFetch ?? appId).trim();
    if (!query) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `/api/status?id=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setRecord(null);
        setError(data.error || "Not found");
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
    ? STAGES.findIndex((s) => s.key === record.currentStage)
    : -1;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <SearchCheck className="h-6 w-6 text-teal-700" />
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Track Application Status
            </h1>
            <p className="text-sm text-slate-600">
              Enter your application ID to see exact stage, missing documents, and voice updates. Data is used only for status lookup.
            </p>
          </div>
        </div>

        <DemoNotice messages={TRACK_DEMO_NOTICE} />

        <div className="flex flex-wrap gap-2 text-xs">
          {["HS-1042", "HS-2088", "HS-3190"].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setAppId(sample);
                handleLookup(sample);
              }}
              className="rounded-lg bg-slate-100 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-200"
            >
              Sample: {sample}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLookup();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={appId}
            onChange={(e) => setAppId(e.target.value)}
            placeholder="Enter Application ID (e.g. HS-1042)"
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
          >
            {loading ? "Checking..." : "Track"}
          </button>
        </form>

        {error && (
          <p className="text-sm font-medium text-rose-700">{error}</p>
        )}
      </div>

      {record && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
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
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
            {STAGES.map((stage, idx) => {
              const completed = idx <= currentIndex;
              return (
                <div
                  key={stage.key}
                  className={`rounded-xl border p-2.5 text-center text-xs font-semibold ${
                    completed
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : "border-slate-200 bg-slate-50 text-slate-400"
                  }`}
                >
                  <div className="mb-1 flex justify-center">
                    <CheckCircle2
                      className={`h-4 w-4 ${
                        completed ? "text-emerald-600" : "text-slate-300"
                      }`}
                    />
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
                <strong>Missing Document Alert:</strong>{" "}
                {record.missingDocument[language]}
              </div>
            </div>
          )}

          <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-800">
            <strong>Next Action:</strong> {record.nextAction[language]}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span>Source: {record.sourceChannel}</span>
            <label className="inline-flex items-center gap-2 font-medium text-slate-400 cursor-not-allowed">
              <input
                type="checkbox"
                checked={reminderOptIn}
                disabled
                className="rounded border-slate-300 text-slate-400"
              />
              <Bell className="h-3.5 w-3.5 text-slate-400" />
              {REMINDER_DEMO_LABEL[language]}
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
