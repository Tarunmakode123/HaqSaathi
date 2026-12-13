-- HaqSaathi Production Schema for Supabase (PostgreSQL + pgvector)
-- Run this in Supabase SQL Editor before deploying.

create extension if not exists vector;

-- 1. Official Government Schemes
create table if not exists public.schemes (
  id text primary key,
  slug text unique not null,
  name_en text not null,
  name_hi text not null,
  name_mr text not null,
  category text not null,
  ministry text not null,
  level text not null check (level in ('central', 'state')),
  state_code text, -- null for central schemes, e.g. 'MH' for Maharashtra
  benefit_summary_en text not null,
  benefit_summary_hi text not null,
  benefit_summary_mr text not null,
  benefit_amount_inr integer,
  rules jsonb not null, -- exact deterministic rules (age, income, gender, occupation, etc.)
  documents_required jsonb not null, -- list of required documents
  where_to_apply_en text not null,
  where_to_apply_hi text not null,
  where_to_apply_mr text not null,
  deadline_info text not null,
  official_url text not null,
  last_verified date not null default current_date,
  created_at timestamptz not null default now()
);

-- 2. RAG Knowledge Chunks from Official Scheme Guidelines
-- NOTE: Current app retrieval (`src/lib/rag.ts`) is keyword-based over curated
-- scheme data in `src/data/schemes.ts`. The pgvector table and RPC below are
-- kept for planned future vector-embedding retrieval.
create table if not exists public.scheme_chunks (
  id uuid primary key default gen_random_uuid(),
  scheme_id text not null references public.schemes(id) on delete cascade,
  chunk_text text not null,
  source_url text not null,
  embedding vector(768),
  created_at timestamptz not null default now()
);

create index if not exists scheme_chunks_embedding_idx
  on public.scheme_chunks using ivfflat (embedding vector_cosine_ops)
  with (lists = 20);

-- Vector similarity search RPC for RAG
create or replace function public.match_scheme_chunks(
  query_embedding vector(768),
  match_count int default 6
)
returns table (
  id uuid,
  scheme_id text,
  chunk_text text,
  source_url text,
  similarity float
)
language sql stable
as $$
  select
    sc.id,
    sc.scheme_id,
    sc.chunk_text,
    sc.source_url,
    1 - (sc.embedding <=> query_embedding) as similarity
  from public.scheme_chunks sc
  where sc.embedding is not null
  order by sc.embedding <=> query_embedding
  limit match_count;
$$;

-- 3. Application Status Tracking (DPDP Act: minimal data, no Aadhaar/bank/OTP)
create table if not exists public.applications (
  application_id text primary key,
  scheme_id text not null references public.schemes(id),
  scheme_name text not null,
  district text not null,
  state text not null,
  current_stage text not null check (
    current_stage in (
      'submitted',
      'docs_received',
      'docs_verified',
      'under_review',
      'approved',
      'payment_started'
    )
  ),
  missing_document text,
  next_action_en text not null,
  next_action_hi text not null,
  next_action_mr text not null,
  source_channel text not null default 'Official State Portal / CSC',
  reminder_consent boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 4. CSC Operator Handoffs (Pre-filled non-sensitive summary)
create table if not exists public.csc_handoffs (
  id uuid primary key default gen_random_uuid(),
  ticket_code text unique not null,
  language text not null,
  state text not null,
  district text not null,
  reason text not null,
  profile_summary jsonb not null, -- non-PII summary (age band, occupation, income band)
  candidate_schemes jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'assigned', 'resolved')),
  created_at timestamptz not null default now()
);

-- 5. Responsible AI Error Reports & Audit Log
create table if not exists public.error_reports (
  id uuid primary key default gen_random_uuid(),
  scheme_id text,
  language text not null,
  description text not null,
  created_at timestamptz not null default now()
);

-- 6. Anonymous District Awareness Analytics (no PII)
create table if not exists public.awareness_events (
  id uuid primary key default gen_random_uuid(),
  state text not null,
  district text not null,
  language text not null,
  channel text not null check (channel in ('web', 'voice', 'sms', 'whatsapp')),
  matched_count integer not null default 0,
  created_at timestamptz not null default now()
);
