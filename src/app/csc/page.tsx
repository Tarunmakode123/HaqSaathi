"use client";

import React, { useEffect, useState } from "react";
import { BarChart3, ShieldCheck, Users } from "lucide-react";
import { DemoNotice } from "@/components/DemoNotice";
import { CSCHandoffRecord } from "@/types/haqsaathi";

const ANALYTICS_DEMO_NOTICE = {
  en: "Sample data for demonstration. Live district counts will come from anonymised pilot usage.",
  hi: "डेमो के लिए नमूना डेटा। वास्तविक जिला आंकड़े पायलट उपयोग से आएंगे।",
  mr: "डेमोसाठी नमुना डेटा. प्रत्यक्ष जिल्हा आकडेवारी पायलट वापरातून येईल.",
};

const QUEUE_DEMO_NOTICE = {
  en: "Demo-only handoff queue. Real CSC routing is planned for district pilot partners.",
  hi: "केवल डेमो सहायता कतार। वास्तविक CSC रूटिंग जिला पायलट में जोड़ी जाएगी।",
  mr: "फक्त डेमो मदत रांग. प्रत्यक्ष CSC रूटिंग जिल्हा पायलटमध्ये जोडले जाईल.",
};

interface DistrictStat {
  state: string;
  district: string;
  sessions: number;
  avgMatched: number;
  cscHandoffs: number;
}

export default function CscDashboardPage() {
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
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-2">
        <div className="flex items-center gap-2.5">
          <Users className="h-6 w-6 text-teal-700" />
          <h1 className="text-xl font-bold text-slate-900">
            CSC Operator Handoff Queue & District Awareness Insights
          </h1>
        </div>
        <p className="text-sm text-slate-600">
          Pre-filled citizen summaries allow Common Service Centre (CSC) operators to assist citizens faster without asking them to repeat their story. Zero Aadhaar, bank, or OTP data is ever stored.
        </p>
      </section>

      {/* Anonymous District Awareness Gap Analytics */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-teal-700" />
          <h2 className="text-base font-bold text-slate-900">
            Anonymous District Awareness Analytics (Sample Data)
          </h2>
        </div>

        <DemoNotice messages={ANALYTICS_DEMO_NOTICE} />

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
                Citizens served: <strong>{row.sessions}</strong>
              </p>
              <p className="text-xs text-slate-700">
                Avg schemes matched: <strong>{row.avgMatched}</strong>
              </p>
              <p className="text-xs text-teal-800 font-semibold">
                CSC handoffs: {row.cscHandoffs}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CSC Handoff Queue */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Recent CSC Case Summaries (Demo Queue)
          </h2>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <ShieldCheck className="h-4 w-4" />
            PII-Free Summaries
          </span>
        </div>

        <DemoNotice messages={QUEUE_DEMO_NOTICE} />

        {loading ? (
          <p className="text-sm text-slate-500">Loading handoff queue...</p>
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
                    Age: {item.profileSummary.ageBand}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5">
                    Occupation: {item.profileSummary.occupation}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5">
                    Income: {item.profileSummary.incomeBand}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5">
                    Candidate Schemes: {item.candidateSchemes.join(", ") || "General Check"}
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
