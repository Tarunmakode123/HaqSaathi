import { SCHEMES } from "@/data/schemes";
import { Language } from "@/types/haqsaathi";

export interface RetrievedChunk {
  schemeId: string;
  schemeName: string;
  officialUrl: string;
  lastVerified: string;
  text: string;
  score: number;
}

const STOPWORDS = new Set([
  "the",
  "is",
  "a",
  "an",
  "for",
  "to",
  "of",
  "in",
  "and",
  "or",
  "how",
  "what",
  "can",
  "i",
  "my",
  "me",
  "get",
  "apply",
  "scheme",
  "yojana",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

/**
 * Keyword-based retrieval over curated scheme data in `src/data/schemes.ts`.
 * Returns official source URLs and returns empty when no scheme clears the threshold.
 * (pgvector embeddings in Supabase are planned future work.)
 */
export function retrieveOfficialChunks(
  query: string,
  language: Language = "en",
  topK = 4
): RetrievedChunk[] {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return [];

  const scored: RetrievedChunk[] = SCHEMES.map((scheme) => {
    const corpus = [
      scheme.name.en,
      scheme.name.hi,
      scheme.name.mr,
      scheme.category,
      scheme.ministry,
      scheme.benefitSummary[language],
      scheme.benefitSummary.en,
      scheme.ragDetails,
      scheme.whereToApply[language],
      ...scheme.documentsRequired[language],
    ]
      .join(" ")
      .toLowerCase();

    let hits = 0;
    for (const token of queryTokens) {
      if (corpus.includes(token)) {
        hits += token.length > 4 ? 2 : 1;
      }
    }

    const score = hits / Math.max(queryTokens.length * 1.5, 1);

    return {
      schemeId: scheme.id,
      schemeName: scheme.name[language],
      officialUrl: scheme.officialUrl,
      lastVerified: scheme.lastVerified,
      text: `${scheme.name[language]} (${scheme.ministry}): ${scheme.benefitSummary[language]} Documents: ${scheme.documentsRequired[language].join(", ")}. Apply at: ${scheme.whereToApply[language]}. Details: ${scheme.ragDetails}`,
      score: Math.min(score, 1),
    };
  })
    .filter((chunk) => chunk.score >= 0.2)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  return scored;
}
