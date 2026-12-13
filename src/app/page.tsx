"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookmarkCheck,
  CheckCircle2,
  ExternalLink,
  Flag,
  HelpCircle,
  Send,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { HaqSaathiLogo } from "@/components/HaqSaathiLogo";
import {
  SpeakButton,
  VoiceRecorderButton,
} from "@/components/VoiceRecorderButton";
import {
  CitizenProfile,
  EligibilityResult,
  Gender,
  Language,
  MaritalStatus,
  Occupation,
} from "@/types/haqsaathi";

const UI_TEXT: Record<
  Language,
  {
    heroTitle: string;
    heroSub: string;
    voiceLabel: string;
    voicePlaceholder: string;
    understandBtn: string;
    confirmTitle: string;
    checkBtn: string;
    saveOffline: string;
    savedOffline: string;
    cscBtn: string;
    askTitle: string;
    askPlaceholder: string;
    askBtn: string;
    fraudBanner: string;
  }
> = {
  en: {
    heroTitle: "Speak in your language. Discover every welfare scheme you qualify for.",
    heroSub:
      "Voice-first guidance from verified official government sources. Free for citizens. No Aadhaar, bank account, or OTP required.",
    voiceLabel: "1. Speak or type your situation",
    voicePlaceholder:
      "Example: I am a 64 year old widow living in Wardha, Maharashtra. I work on farms and earn around ₹60,000 a year.",
    understandBtn: "Understand & Fill Details",
    confirmTitle: "2. Confirm your details (catch speech errors before matching)",
    checkBtn: "Find My Eligible Schemes",
    saveOffline: "Save Offline Pack",
    savedOffline: "Saved for Offline Reading",
    cscBtn: "Need Help? Send Summary to CSC",
    askTitle: "3. Ask a follow-up question (Grounded in official sources)",
    askPlaceholder: "e.g., What documents are needed for widow pension?",
    askBtn: "Ask HaqSaathi",
    fraudBanner:
      "Fraud Protection: HaqSaathi is 100% FREE and NEVER asks for money, Aadhaar, bank details, or OTP.",
  },
  hi: {
    heroTitle: "अपनी भाषा में बोलें। जानें कि आप किन सरकारी योजनाओं के पात्र हैं।",
    heroSub:
      "सत्यापित सरकारी स्रोतों से आवाज-आधारित मार्गदर्शन। नागरिकों के लिए मुफ्त। आधार, बैंक खाता या OTP की जरूरत नहीं।",
    voiceLabel: "1. अपनी स्थिति बोलकर या लिखकर बताएं",
    voicePlaceholder:
      "उदाहरण: मैं 64 साल की विधवा हूँ, वर्धा महाराष्ट्र में रहती हूँ और खेत में मजदूरी करती हूँ।",
    understandBtn: "समझें और विवरण भरें",
    confirmTitle: "2. अपने विवरण की पुष्टि करें",
    checkBtn: "मेरी पात्र योजनाएं देखें",
    saveOffline: "ऑफलाइन पैक सेव करें",
    savedOffline: "ऑफलाइन के लिए सेव किया गया",
    cscBtn: "मदद चाहिए? CSC को सारांश भेजें",
    askTitle: "3. कोई भी सवाल पूछें (केवल आधिकारिक स्रोतों से उत्तर)",
    askPlaceholder: "जैसे: विधवा पेंशन के लिए कौन से दस्तावेज़ चाहिए?",
    askBtn: "हकसाथी से पूछें",
    fraudBanner:
      "धोखाधड़ी से सुरक्षा: हकसाथी 100% मुफ्त है और कभी पैसे, आधार, बैंक खाता या OTP नहीं मांगता।",
  },
  mr: {
    heroTitle: "तुमच्या भाषेत बोला. तुम्ही कोणत्या सरकारी योजनांसाठी पात्र आहात ते जाणून घ्या.",
    heroSub:
      "अधिकृत सरकारी कागदपत्रांवर आधारित आवाज मार्गदर्शन. नागरिकांसाठी मोफत. आधार, बँक खाते किंवा OTP आवश्यक नाही.",
    voiceLabel: "1. तुमची परिस्थिती बोलून किंवा लिहून सांगा",
    voicePlaceholder:
      "उदाहरण: मी ६४ वर्षांची विधवा आहे, वर्धा महाराष्ट्रात राहते आणि शेतात मजुरी करते.",
    understandBtn: "समजून घ्या आणि तपशील भरा",
    confirmTitle: "2. तुमच्या माहितीची खात्री करा",
    checkBtn: "माझ्या पात्र योजना पहा",
    saveOffline: "ऑफलाइन पॅक जतन करा",
    savedOffline: "ऑफलाइनसाठी जतन केले",
    cscBtn: "मदत हवी? CSC ला सारांश पाठवा",
    askTitle: "3. पुढील प्रश्न विचारा (केवळ अधिकृत स्रोतांवर आधारित)",
    askPlaceholder: "उदा. विधवा पेन्शनसाठी कोणती कागदपत्रे लागतात?",
    askBtn: "हकसाथीला विचारा",
    fraudBanner:
      "फसवणूक सुरक्षा: हकसाथी १००% मोफत आहे आणि कधीही पैसे, आधार, बँक तपशील किंवा OTP मागत नाही.",
  },
};

const DEFAULT_PROFILE: CitizenProfile = {
  age: 64,
  gender: "female",
  state: "Maharashtra",
  district: "Wardha",
  occupation: "daily_wage",
  annualIncomeInr: 72000,
  maritalStatus: "widowed",
  ownsLand: false,
  hasDisability: false,
};

export default function HomePage() {
  const { language, speakText } = useLanguage();
  const t = UI_TEXT[language];

  const [freeText, setFreeText] = useState("");
  const [confirmationMsg, setConfirmationMsg] = useState("");
  const [intakeNotice, setIntakeNotice] = useState("");
  const [inferredFields, setInferredFields] = useState<string[]>([]);
  const [piiWarning, setPiiWarning] = useState("");
  const [profile, setProfile] = useState<CitizenProfile>(DEFAULT_PROFILE);
  const [matches, setMatches] = useState<EligibilityResult[] | null>(null);
  const [loadingIntake, setLoadingIntake] = useState(false);
  const [loadingMatch, setLoadingMatch] = useState(false);
  const [savedOffline, setSavedOffline] = useState(false);

  const [qaInput, setQaInput] = useState("");
  const [qaLoading, setQaLoading] = useState(false);
  const [qaResult, setQaResult] = useState<{
    answer: string;
    citations: Array<{ schemeName: string; officialUrl: string; lastVerified: string }>;
    uncertain: boolean;
    piiWarning?: string;
    fallbackNotice?: string;
  } | null>(null);

  const [cscTicket, setCscTicket] = useState<string | null>(null);
  const [reportMsg, setReportMsg] = useState<string | null>(null);

  const handleUnderstand = async () => {
    if (!freeText.trim()) return;
    setLoadingIntake(true);
    setPiiWarning("");
    setIntakeNotice("");
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "intake", text: freeText, language }),
      });
      const data = await res.json();
      if (!res.ok) {
        setIntakeNotice(data.error || "Please wait a moment and try again.");
        return;
      }
      if (data.fallbackNotice) setIntakeNotice(data.fallbackNotice);
      if (data.piiWarning) setPiiWarning(data.piiWarning);
      setInferredFields(Array.isArray(data.inferredFields) ? data.inferredFields : []);
      if (data.extracted) {
        setProfile((prev) => ({ ...prev, ...data.extracted }));
      }
      if (data.confirmationPrompt) {
        setConfirmationMsg(data.confirmationPrompt);
        speakText(data.confirmationPrompt);
      }
    } finally {
      setLoadingIntake(false);
    }
  };

  const handleMatchSchemes = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoadingMatch(true);
    setSavedOffline(false);
    try {
      const res = await fetch("/api/schemes/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (data.matches) {
        setMatches(data.matches);
      }
    } finally {
      setLoadingMatch(false);
    }
  };

  const handleSaveOfflinePack = () => {
    if (!matches) return;
    const pack = {
      savedAt: new Date().toISOString(),
      language,
      schemes: matches.map((m) => m.scheme),
    };
    localStorage.setItem("haqsaathi_offline_pack", JSON.stringify(pack));
    setSavedOffline(true);
  };

  const handleCscHandoff = async () => {
    const res = await fetch("/api/csc/handoff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language,
        state: profile.state,
        district: profile.district || "General",
        reason:
          freeText.trim() ||
          "Citizen requested human CSC operator assistance to verify documents and apply.",
        profileSummary: {
          ageBand: `${Math.floor(profile.age / 10) * 10}–${Math.floor(profile.age / 10) * 10 + 9}`,
          gender: profile.gender,
          occupation: profile.occupation,
          incomeBand:
            profile.annualIncomeInr <= 100000
              ? "Under ₹1,00,000"
              : "₹1,00,000–₹2,50,000",
          maritalStatus: profile.maritalStatus,
          hasDisability: profile.hasDisability,
        },
        candidateSchemes: (matches ?? []).map((m) => m.scheme.id),
      }),
    });
    const data = await res.json();
    if (data.handoff?.ticketCode) {
      setCscTicket(
        data.savedTemporarily
          ? `${data.handoff.ticketCode} (saved temporarily)`
          : data.handoff.ticketCode
      );
    }
  };

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qaInput.trim()) return;
    setQaLoading(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "qa", text: qaInput, language }),
      });
      const data = await res.json();
      if (!res.ok) {
        setQaResult({
          answer: data.error || "Please wait a moment and try again.",
          citations: [],
          uncertain: true,
        });
      } else {
        setQaResult(data);
      }
    } finally {
      setQaLoading(false);
    }
  };

  const handleReportError = async (schemeId: string) => {
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        schemeId,
        language,
        description: `User flagged scheme ${schemeId} for rule/date review.`,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setReportMsg(
      data.savedTemporarily
        ? `Reported ${schemeId} (saved temporarily). Thank you!`
        : `Reported ${schemeId} for audit review. Thank you!`
    );
    setTimeout(() => setReportMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Fraud & Privacy Banner */}
      <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm font-medium text-amber-900">
        <ShieldAlert className="h-5 w-5 shrink-0 text-amber-700" />
        <span>{t.fraudBanner}</span>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-950 via-teal-800 to-emerald-700 p-5 sm:p-8 text-white shadow-xl ring-1 ring-white/15">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-emerald-400/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-amber-300/10 blur-2xl" />

        <div className="relative max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <HaqSaathiLogo size={48} className="ring-2 ring-white/30 rounded-2xl shadow-md" />
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-xs border border-white/15">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Voice-First AI • Exact Rules Engine • Official Citations
            </div>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight tracking-tight">
            {t.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-teal-50/90 max-w-2xl leading-relaxed">
            {t.heroSub}
          </p>

          {/* 3-Step Visual Journey Strip */}
          <div className="grid grid-cols-3 gap-2 pt-1 max-w-xl text-[11px] sm:text-xs font-semibold">
            <div className="rounded-xl bg-white/10 border border-white/15 px-2.5 py-2 backdrop-blur-xs">
              <span className="text-amber-300">01</span> Speak / Type
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 px-2.5 py-2 backdrop-blur-xs">
              <span className="text-amber-300">02</span> Confirm Facts
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 px-2.5 py-2 backdrop-blur-xs">
              <span className="text-amber-300">03</span> Claim Rights
            </div>
          </div>
        </div>

        {/* Quick Demo Profiles */}
        <div className="relative mt-5 flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setFreeText(
                "My husband passed away last year. I am 64, live in Wardha, Maharashtra, and work on farms."
              );
              setProfile(DEFAULT_PROFILE);
            }}
            className="min-h-[36px] rounded-full bg-white/15 border border-white/20 px-3.5 py-1.5 font-semibold hover:bg-white/25 transition"
          >
            Sample: 64yo Widow Farm Worker (MH)
          </button>
          <button
            type="button"
            onClick={() => {
              setFreeText(
                "I am a 42 year old farmer in Nashik, Maharashtra with 2 acres of land."
              );
              setProfile({
                age: 42,
                gender: "male",
                state: "Maharashtra",
                district: "Nashik",
                occupation: "farmer",
                annualIncomeInr: 140000,
                maritalStatus: "married",
                ownsLand: true,
                hasDisability: false,
              });
            }}
            className="min-h-[36px] rounded-full bg-white/15 border border-white/20 px-3.5 py-1.5 font-semibold hover:bg-white/25 transition"
          >
            Sample: Small Farmer (MH)
          </button>
          <button
            type="button"
            onClick={() => {
              setFreeText("I am a 20 year old college student in Bhopal, Madhya Pradesh.");
              setProfile({
                age: 20,
                gender: "female",
                state: "Madhya Pradesh",
                district: "Bhopal",
                occupation: "student",
                annualIncomeInr: 110000,
                maritalStatus: "single",
                ownsLand: false,
                hasDisability: false,
              });
            }}
            className="min-h-[36px] rounded-full bg-white/15 border border-white/20 px-3.5 py-1.5 font-semibold hover:bg-white/25 transition"
          >
            Sample: Student (MP)
          </button>
        </div>
      </section>

      {/* Step 1: Voice / Text Intake */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">
              1
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              {t.voiceLabel}
            </h2>
          </div>
          <VoiceRecorderButton
            onTranscript={(spoken) =>
              setFreeText((prev) => (prev ? `${prev} ${spoken}` : spoken))
            }
          />
        </div>

        <textarea
          rows={3}
          value={freeText}
          onChange={(e) => setFreeText(e.target.value)}
          placeholder={t.voicePlaceholder}
          className="w-full rounded-xl border border-slate-300 bg-slate-50/60 p-3.5 text-sm focus:bg-white focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100 transition"
        />

        {piiWarning && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {piiWarning}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleUnderstand}
            disabled={loadingIntake || !freeText.trim()}
            className="w-full sm:w-auto min-h-[44px] rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 transition"
          >
            {loadingIntake ? "..." : t.understandBtn}
          </button>
          {confirmationMsg && (
            <div className="flex flex-1 items-center justify-between gap-2 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs sm:text-sm text-teal-900">
              <span>{confirmationMsg}</span>
              <SpeakButton text={confirmationMsg} />
            </div>
          )}
        </div>
        {intakeNotice && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
            {intakeNotice}
          </div>
        )}
      </section>

      {/* Step 2: Structured Confirmation Form */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm">
        <div className="flex items-center gap-2.5 mb-4">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">
            2
          </span>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            {t.confirmTitle}
          </h2>
        </div>

        <form onSubmit={handleMatchSchemes} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Age
            </label>
            <input
              type="number"
              min={1}
              max={110}
              value={profile.age}
              onChange={(e) =>
                setProfile({ ...profile, age: Number(e.target.value) || 0 })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Gender
            </label>
            <select
              value={profile.gender}
              onChange={(e) =>
                setProfile({ ...profile, gender: e.target.value as Gender })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              State
              {inferredFields.includes("state") && (
                <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                  {language === "hi"
                    ? "अनुमानित — जांचें"
                    : language === "mr"
                    ? "अंदाजे — तपासा"
                    : "We guessed this, please check"}
                </span>
              )}
            </label>
            <select
              value={profile.state}
              onChange={(e) => {
                setProfile({ ...profile, state: e.target.value });
                setInferredFields((prev) => prev.filter((f) => f !== "state"));
              }}
              className={`w-full rounded-lg border px-3 py-2 text-sm ${
                inferredFields.includes("state")
                  ? "border-amber-400 bg-amber-50/40"
                  : "border-slate-300"
              }`}
            >
              <option value="Maharashtra">Maharashtra</option>
              <option value="Madhya Pradesh">Madhya Pradesh</option>
              <option value="Uttar Pradesh">Uttar Pradesh</option>
              <option value="Bihar">Bihar</option>
              <option value="Rajasthan">Rajasthan</option>
              <option value="Other">Other State</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              District
            </label>
            <input
              type="text"
              value={profile.district}
              onChange={(e) =>
                setProfile({ ...profile, district: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Occupation
            </label>
            <select
              value={profile.occupation}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  occupation: e.target.value as Occupation,
                })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="daily_wage">Daily Wage / Farm Worker</option>
              <option value="farmer">Farmer</option>
              <option value="artisan">Traditional Artisan</option>
              <option value="street_vendor">Street Vendor</option>
              <option value="student">Student</option>
              <option value="self_employed">Self Employed</option>
              <option value="homemaker">Homemaker</option>
              <option value="unemployed">Unemployed</option>
              <option value="retired">Retired</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Annual Family Income (₹)
            </label>
            <input
              type="number"
              min={0}
              step={5000}
              value={profile.annualIncomeInr}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  annualIncomeInr: Number(e.target.value) || 0,
                })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Marital Status
            </label>
            <select
              value={profile.maritalStatus}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  maritalStatus: e.target.value as MaritalStatus,
                })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="married">Married</option>
              <option value="widowed">Widowed</option>
              <option value="single">Single</option>
              <option value="divorced">Divorced</option>
            </select>
          </div>

          <div className="flex flex-col justify-center gap-2 pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={profile.ownsLand}
                onChange={(e) =>
                  setProfile({ ...profile, ownsLand: e.target.checked })
                }
                className="rounded border-slate-300 text-teal-700"
              />
              Owns cultivable land
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={profile.hasDisability}
                onChange={(e) =>
                  setProfile({ ...profile, hasDisability: e.target.checked })
                }
                className="rounded border-slate-300 text-teal-700"
              />
              Person with disability (≥40%)
            </label>
          </div>

          <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={loadingMatch}
              className="w-full sm:w-auto min-h-[46px] rounded-xl bg-teal-700 px-6 py-3 text-sm font-bold text-white hover:bg-teal-800 shadow-sm transition disabled:opacity-60"
            >
              {loadingMatch ? "Checking..." : t.checkBtn}
            </button>

            <button
              type="button"
              onClick={handleCscHandoff}
              className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              <UserCheck className="h-4 w-4 text-teal-700" />
              {t.cscBtn}
            </button>

            {cscTicket && (
              <Link
                href="/csc"
                className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800"
              >
                CSC Ticket Created: {cscTicket} → View in CSC Portal
              </Link>
            )}
          </div>
        </form>
      </section>

      {/* Matched Schemes Results */}
      {matches && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              {matches.length} Matching Schemes Found
            </h2>
            <button
              type="button"
              onClick={handleSaveOfflinePack}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-300 bg-teal-50 px-4 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100 transition"
            >
              <BookmarkCheck className="h-4 w-4" />
              {savedOffline ? t.savedOffline : t.saveOffline}
            </button>
          </div>

          {reportMsg && (
            <div className="rounded-xl bg-slate-800 px-4 py-2 text-xs text-white">
              {reportMsg}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {matches.map(({ scheme, status, reasons }) => (
              <article
                key={scheme.id}
                className={`rounded-2xl border border-slate-200 border-l-4 bg-white p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between gap-4 ${
                  status === "eligible"
                    ? "border-l-emerald-600"
                    : "border-l-amber-500"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          status === "eligible"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {status === "eligible" ? "Eligible" : "Likely — Verify at CSC"}
                      </span>
                      {scheme.benefitAmountInr && (
                        <span className="rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-xs font-bold text-teal-800">
                          ₹{scheme.benefitAmountInr.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                    <SpeakButton
                      text={`${scheme.name[language]}. ${scheme.benefitSummary[language]}. ${scheme.whereToApply[language]}`}
                    />
                  </div>

                  <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    <span>{scheme.level}</span>
                    <span>•</span>
                    <span>{scheme.category}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    {scheme.name[language]}
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {scheme.benefitSummary[language]}
                  </p>

                  <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 text-xs space-y-2">
                    <p>
                      <strong className="text-slate-900">Why matched:</strong>{" "}
                      <span className="text-slate-700">{reasons.join(" • ")}</span>
                    </p>
                    <p>
                      <strong className="text-slate-900">Documents:</strong>{" "}
                      <span className="text-slate-700">{scheme.documentsRequired[language].join(", ")}</span>
                    </p>
                    <p>
                      <strong className="text-slate-900">Where to apply:</strong>{" "}
                      <span className="text-slate-700">{scheme.whereToApply[language]}</span>
                    </p>
                    <p>
                      <strong className="text-slate-900">Deadline:</strong>{" "}
                      <span className="text-slate-700">{scheme.deadlineInfo[language]}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                  <a
                    href={scheme.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
                  >
                    Official Source <ExternalLink className="h-3 w-3" />
                  </a>
                  <span className="text-slate-400">
                    Verified: {scheme.lastVerified}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleReportError(scheme.id)}
                    className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-600"
                  >
                    <Flag className="h-3 w-3" />
                    Report Error
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Step 3: Grounded RAG Q&A */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-teal-700" />
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            {t.askTitle}
          </h2>
        </div>

        <form onSubmit={handleAskQuestion} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={qaInput}
            onChange={(e) => setQaInput(e.target.value)}
            placeholder={t.askPlaceholder}
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={qaLoading || !qaInput.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {qaLoading ? "..." : t.askBtn}
          </button>
        </form>

        {qaResult && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 text-sm">
            {qaResult.fallbackNotice && (
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900">
                {qaResult.fallbackNotice}
              </p>
            )}
            {qaResult.piiWarning && (
              <p className="text-xs font-semibold text-rose-700">
                {qaResult.piiWarning}
              </p>
            )}
            <div className="flex items-start justify-between gap-2">
              <p className="text-slate-800 whitespace-pre-line">{qaResult.answer}</p>
              <SpeakButton text={qaResult.answer} />
            </div>
            {qaResult.citations.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200 text-xs">
                {qaResult.citations.map((c, idx) => (
                  <a
                    key={idx}
                    href={c.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md bg-white border border-slate-200 px-2.5 py-1 text-teal-700 hover:underline"
                  >
                    {c.schemeName} <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
