import { createClient, SupabaseClient } from "@supabase/supabase-js";
import {
  DISTRICT_AWARENESS_STATS,
  INITIAL_APPLICATIONS,
  INITIAL_CSC_HANDOFFS,
} from "@/data/mock-applications";
import {
  ApplicationRecord,
  CSCHandoffRecord,
  Language,
} from "@/types/haqsaathi";

let cachedClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;
  if (!cachedClient) {
    cachedClient = createClient(url, key, {
      auth: { persistSession: false },
    });
  }
  return cachedClient;
}

// In-memory fallback stores for local/demo use when Supabase is unavailable
const memoryApplications = new Map<string, ApplicationRecord>(
  INITIAL_APPLICATIONS.map((app) => [app.applicationId.toUpperCase(), app])
);
const memoryHandoffs: CSCHandoffRecord[] = [...INITIAL_CSC_HANDOFFS];
const memoryErrorReports: Array<{
  id: string;
  schemeId?: string;
  language: string;
  description: string;
  createdAt: string;
}> = [];

export async function findApplicationById(
  applicationId: string
): Promise<ApplicationRecord | null> {
  const normalized = applicationId.trim().toUpperCase();
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const { data, error } = await supabase
      .from("applications")
      .select("*")
      .eq("application_id", normalized)
      .maybeSingle();

    if (error) {
      console.warn("Supabase select error:", error.code ?? "DB_SELECT_ERROR");
    } else if (data) {
      return {
        applicationId: data.application_id,
        schemeId: data.scheme_id,
        schemeName: {
          en: data.scheme_name,
          hi: data.scheme_name,
          mr: data.scheme_name,
        },
        district: data.district,
        state: data.state,
        currentStage: data.current_stage,
        missingDocument: data.missing_document
          ? {
              en: data.missing_document,
              hi: data.missing_document,
              mr: data.missing_document,
            }
          : undefined,
        nextAction: {
          en: data.next_action_en,
          hi: data.next_action_hi,
          mr: data.next_action_mr,
        },
        sourceChannel: data.source_channel,
        reminderConsent: data.reminder_consent,
        updatedAt: data.updated_at,
      };
    }
  }

  return memoryApplications.get(normalized) ?? null;
}

export async function listApplications(): Promise<ApplicationRecord[]> {
  return Array.from(memoryApplications.values());
}

export async function createCscHandoff(
  payload: Omit<CSCHandoffRecord, "id" | "ticketCode" | "status" | "createdAt">
): Promise<{ handoff: CSCHandoffRecord; savedTemporarily: boolean }> {
  const ticketCode = `CSC-${payload.state.slice(0, 2).toUpperCase()}-${Math.floor(
    100 + Math.random() * 900
  )}`;
  const record: CSCHandoffRecord = {
    id: `handoff-${Date.now()}`,
    ticketCode,
    ...payload,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  let savedTemporarily = true;
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from("csc_handoffs").insert({
      ticket_code: record.ticketCode,
      language: record.language,
      state: record.state,
      district: record.district,
      reason: record.reason,
      profile_summary: record.profileSummary,
      candidate_schemes: record.candidateSchemes,
      status: record.status,
    });

    if (error) {
      console.warn("Supabase insert error:", error.code ?? "DB_INSERT_ERROR");
    } else {
      savedTemporarily = false;
    }
  }

  memoryHandoffs.unshift(record);
  return { handoff: record, savedTemporarily };
}

export async function listCscHandoffs(): Promise<CSCHandoffRecord[]> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("csc_handoffs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(25);

    if (error) {
      console.warn("Supabase select error:", error.code ?? "DB_SELECT_ERROR");
    } else if (data && data.length > 0) {
      return data.map((row) => ({
        id: row.id,
        ticketCode: row.ticket_code,
        language: row.language as Language,
        state: row.state,
        district: row.district,
        reason: row.reason,
        profileSummary: row.profile_summary,
        candidateSchemes: row.candidate_schemes,
        status: row.status,
        createdAt: row.created_at,
      }));
    }
  }
  return memoryHandoffs;
}

export async function recordErrorReport(input: {
  schemeId?: string;
  language: Language;
  description: string;
}) {
  let savedTemporarily = true;
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from("error_reports").insert({
      scheme_id: input.schemeId ?? null,
      language: input.language,
      description: input.description,
    });

    if (error) {
      console.warn("Supabase insert error:", error.code ?? "DB_INSERT_ERROR");
    } else {
      savedTemporarily = false;
    }
  }

  const entry = {
    id: `err-${Date.now()}`,
    ...input,
    createdAt: new Date().toISOString(),
  };
  memoryErrorReports.unshift(entry);
  return { report: entry, savedTemporarily };
}

export async function getDistrictAwarenessStats() {
  return DISTRICT_AWARENESS_STATS;
}
