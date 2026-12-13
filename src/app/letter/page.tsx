"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FileText, Upload, AlertCircle, CheckCircle, UserCheck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { SpeakButton } from "@/components/VoiceRecorderButton";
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
        setErrorMsg(data.error || "Please wait a moment and try again.");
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
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <FileText className="h-6 w-6 text-teal-700" />
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Explain My Letter (OCR + Voice)
            </h1>
            <p className="text-sm text-slate-600">
              Upload a photo of any government notice or rejection letter, or paste its text. HaqSaathi explains it simply and tells you what to do next.
            </p>
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="space-y-4">
          <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 cursor-pointer hover:border-teal-600 transition">
            <Upload className="h-7 w-7 text-teal-700 mb-2" />
            <span className="text-sm font-semibold text-slate-800">
              {previewName || "Upload photo of government letter (JPG / PNG)"}
            </span>
            <span className="text-xs text-slate-500 mt-1">
              Never upload Aadhaar or bank passbook photos
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-600">
                Or paste / try sample notice text
              </label>
              <button
                type="button"
                onClick={() =>
                  setPastedText(
                    "Sub: Widow Pension Application #HS-1042 - Your application is kept on hold due to missing updated Tehsil Income Certificate. Please submit within 15 days."
                  )
                }
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                Use Sample Rejection Letter
              </button>
            </div>
            <textarea
              rows={3}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="Paste letter text here..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading || (!imageBase64 && !pastedText.trim())}
            className="w-full sm:w-auto rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-50"
          >
            {loading ? "Reading Letter..." : "Explain in Simple Words"}
          </button>
          {errorMsg && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              {errorMsg}
            </p>
          )}
        </form>
      </div>

      {result && (
        <div className="rounded-2xl border border-teal-200 bg-white p-6 shadow-xs space-y-4">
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
              text={`${result.summary}. Next steps: ${result.nextSteps.join(". ")}`}
            />
          </div>

          <p className="text-base font-medium text-slate-900">{result.summary}</p>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-sm text-amber-900 flex items-start gap-2">
            <AlertCircle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
            <div>
              <strong>Key Reason:</strong> {result.keyReason}
              <p className="text-xs mt-1">
                <strong>Deadline:</strong> {result.deadline}
              </p>
            </div>
          </div>

          {result.missingDocuments.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Documents Needed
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
              What To Do Next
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
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <UserCheck className="h-3.5 w-3.5" />
                Connect to Nearest CSC
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
