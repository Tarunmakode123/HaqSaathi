"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FileText, Upload, AlertCircle, CheckCircle, UserCheck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { SpeakButton } from "@/components/VoiceRecorderButton";
import { STRINGS } from "@/i18n/strings";
import { LetterExplanation } from "@/types/haqsaathi";

export default function ExplainLetterPage() {
  const { language, speakText } = useLanguage();
  const [imageBase64, setImageBase64] = useState<string | undefined>();
  const [mimeType, setMimeType] = useState<string | undefined>();
  const [previewName, setPreviewName] = useState<string>("");
  const [pastedText, setPastedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState<LetterExplanation | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    setPreviewName(file.name);
    setMimeType(file.type);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(",")[1];
      setImageBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageBase64 && !pastedText.trim()) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/letter/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64,
          mimeType,
          pastedText,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResult(null);
        setErrorMsg(data.error || STRINGS.letter_error_fallback[language]);
        return;
      }
      setResult(data as LetterExplanation);
      if (data.summary) {
        speakText(data.summary);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-start gap-2.5">
          <FileText className="h-6 w-6 shrink-0 text-teal-700 mt-0.5" />
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {STRINGS.letter_title[language]}
            </h1>
            <p className="text-sm text-slate-600">
              {STRINGS.letter_subtitle[language]}
            </p>
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="space-y-4">
          <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center cursor-pointer hover:border-teal-600 transition">
            <Upload className="h-7 w-7 text-teal-700 mb-2" />
            <span className="text-sm font-semibold text-slate-800 break-words">
              {previewName || STRINGS.letter_upload_prompt[language]}
            </span>
            <span className="text-xs text-slate-500 mt-1">
              {STRINGS.letter_upload_safety[language]}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <label className="text-xs font-semibold text-slate-600">
                {STRINGS.letter_paste_label[language]}
              </label>
              <button
                type="button"
                onClick={() => setPastedText(STRINGS.letter_sample_text[language])}
                className="text-xs font-semibold text-teal-700 hover:underline text-left"
              >
                {STRINGS.letter_sample_btn[language]}
              </button>
            </div>
            <textarea
              rows={3}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder={STRINGS.letter_paste_placeholder[language]}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading || (!imageBase64 && !pastedText.trim())}
            className="w-full sm:w-auto min-h-[44px] rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-50"
          >
            {loading
              ? STRINGS.letter_loading[language]
              : STRINGS.letter_submit_btn[language]}
          </button>
          {errorMsg && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              {errorMsg}
            </p>
          )}
        </form>
      </div>

      {result && (
        <div className="rounded-2xl border border-teal-200 bg-white p-4 sm:p-6 shadow-xs space-y-4">
          {result.fallbackNotice && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
              {result.fallbackNotice}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800 border border-teal-200">
              {result.letterType}
            </span>
            <SpeakButton
              text={`${result.summary}. ${STRINGS.letter_audio_next[language]} ${result.nextSteps.join(". ")}`}
            />
          </div>

          <p className="text-base font-medium text-slate-900">{result.summary}</p>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-sm text-amber-900 flex items-start gap-2">
            <AlertCircle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
            <div>
              <strong>{STRINGS.letter_key_reason[language]}</strong>{" "}
              {result.keyReason}
              <p className="text-xs mt-1">
                <strong>{STRINGS.letter_deadline[language]}</strong>{" "}
                {result.deadline}
              </p>
            </div>
          </div>

          {result.missingDocuments.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                {STRINGS.letter_docs_needed[language]}
              </h3>
              <ul className="list-disc pl-5 text-sm text-slate-800 space-y-1">
                {result.missingDocuments.map((doc, i) => (
                  <li key={i}>{doc}</li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              {STRINGS.letter_next_steps[language]}
            </h3>
            <ul className="space-y-2">
              {result.nextSteps.map((step, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-800">
                  <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <span className="text-xs text-slate-500">{result.disclaimer}</span>
            {result.suggestCscHandoff && (
              <Link
                href="/csc"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <UserCheck className="h-3.5 w-3.5" />
                {STRINGS.letter_connect_csc[language]}
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
