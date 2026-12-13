"use client";

import React, { useEffect, useState } from "react";
import { BarChart3, ShieldCheck, Users } from "lucide-react";
import { DemoNotice } from "@/components/DemoNotice";
import { useLanguage } from "@/context/LanguageContext";
import { STRINGS } from "@/i18n/strings";
import { CSCHandoffRecord } from "@/types/haqsaathi";

interface DistrictStat {
  state: string;
  district: string;
  sessions: number;
  avgMatched: number;
  cscHandoffs: number;
}

export default function CscDashboardPage() {
  const { language } = useLanguage();
  const [handoffs, setHandoffs] = useState<CSCHandoffRecord[]>([]);
  const [stats, setStats] = useState<DistrictStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/csc/handoff")
      .then((res) => res.json())
      .then((data) => {
        setHandoffs(data.handoffs || []);
        setStats(data.districtStats || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs space-y-2">
        <div className="flex items-start gap-2.5">
          <Users className="h-6 w-6 shrink-0 text-teal-700 mt-0.5" />
          <h1 className="text-xl font-bold text-slate-900">
            {STRINGS.csc_title[language]}
          </h1>
        </div>
        <p className="text-sm text-slate-600">
          {STRINGS.csc_subtitle[language]}
        </p>
      </section>

      {/* Anonymous District Awareness Gap Analytics */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 shrink-0 text-teal-700" />
          <h2 className="text-base font-bold text-slate-900">
            {STRINGS.csc_analytics_heading[language]}
          </h2>
        </div>

        <DemoNotice messages={STRINGS.csc_analytics_notice} />

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((row) => (
            <div
              key={`${row.state}-${row.district}`}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1"
            >
              <p className="text-xs font-semibold text-slate-500">
                {row.state}
              </p>
              <p className="text-base font-bold text-slate-900">
                {row.district}
              </p>
              <p className="text-xs text-slate-700">
                {STRINGS.csc_citizens_served[language]}{" "}
                <strong>{row.sessions}</strong>
              </p>
              <p className="text-xs text-slate-700">
                {STRINGS.csc_avg_matched[language]}{" "}
                <strong>{row.avgMatched}</strong>
              </p>
              <p className="text-xs text-teal-800 font-semibold">
                {STRINGS.csc_handoffs_count[language]} {row.cscHandoffs}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CSC Handoff Queue */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            {STRINGS.csc_queue_heading[language]}
          </h2>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <ShieldCheck className="h-4 w-4" />
            {STRINGS.csc_pii_free[language]}
          </span>
        </div>

        <DemoNotice messages={STRINGS.csc_queue_notice} />

        {loading ? (
          <p className="text-sm text-slate-500">
            {STRINGS.csc_loading[language]}
          </p>
        ) : (
          <div className="space-y-3">
            {handoffs.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 p-4 space-y-2 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-teal-800">
                    {item.ticketCode} • {item.district}, {item.state}
                  </span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold uppercase text-amber-800">
                    {item.status}
                  </span>
                </div>
                <p className="text-slate-800">{item.reason}</p>
                <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                  <span className="rounded bg-slate-100 px-2 py-0.5">
                    {STRINGS.csc_age_label[language]} {item.profileSummary.ageBand}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5">
                    {STRINGS.csc_occupation_label[language]}{" "}
                    {item.profileSummary.occupation}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5">
                    {STRINGS.csc_income_label[language]}{" "}
                    {item.profileSummary.incomeBand}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5">
                    {STRINGS.csc_candidates_label[language]}{" "}
                    {item.candidateSchemes.join(", ") ||
                      STRINGS.csc_general_check[language]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
