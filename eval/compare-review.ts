import fs from "node:fs";
import path from "node:path";
import { SCHEMES } from "@/data/schemes";
import { matchCitizenToSchemes } from "@/lib/rules-engine";
import { CitizenProfile } from "@/types/haqsaathi";

interface ProfileCase {
  id: string;
  profile: CitizenProfile;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      result.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

function resolveSchemeId(token: string): string | null {
  const clean = token.trim().toLowerCase();
  if (!clean) return null;
  const match = SCHEMES.find(
    (s) => s.id.toLowerCase() === clean || s.name.en.toLowerCase() === clean
  );
  return match ? match.id : clean;
}

function main() {
  const argPath = process.argv[2];
  if (!argPath) {
    console.error("Usage: npm run eval:compare -- <path-to-reviewed.csv>");
    process.exit(1);
  }

  const csvPath = path.resolve(process.cwd(), argPath);
  if (!fs.existsSync(csvPath)) {
    console.error(`Reviewed CSV not found: ${csvPath}`);
    process.exit(1);
  }

  const profilesPath = path.resolve(process.cwd(), "eval", "profiles.json");
  const profiles = JSON.parse(
    fs.readFileSync(profilesPath, "utf8")
  ) as ProfileCase[];
  const profileMap = new Map(profiles.map((p) => [p.id, p.profile]));

  const rawLines = fs
    .readFileSync(csvPath, "utf8")
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0);

  let reviewerName = "Unspecified";
  let reviewerRole = "Unspecified";
  let headerIdx = 0;

  if (rawLines[0]?.startsWith("#")) {
    const meta = rawLines[0].slice(1);
    const nameMatch = meta.match(/Reviewer Name:\s*([^,]+)/i);
    const roleMatch = meta.match(/Reviewer Role:\s*(.+)$/i);
    if (nameMatch?.[1]) reviewerName = nameMatch[1].trim();
    if (roleMatch?.[1]) reviewerRole = roleMatch[1].trim();
    headerIdx = 1;
  }

  const headers = parseCsvLine(rawLines[headerIdx]).map((h) => h.trim());
  const idCol = headers.indexOf("id");
  const schemesCol = headers.indexOf("reviewer_eligible_schemes");
  const notesCol = headers.indexOf("reviewer_notes");

  if (idCol === -1 || schemesCol === -1) {
    console.error("CSV must contain 'id' and 'reviewer_eligible_schemes' columns.");
    process.exit(1);
  }

  const allSchemeIds = SCHEMES.map((s) => s.id);
  const perProfileSummary: Array<{ id: string; agreementPct: string }> = [];
  const disagreements: Array<{
    profileId: string;
    schemeId: string;
    reviewerSaid: string;
    engineSaid: string;
    note: string;
  }> = [];

  let totalDecisions = 0;
  let totalAgreed = 0;

  for (let i = headerIdx + 1; i < rawLines.length; i++) {
    const cols = parseCsvLine(rawLines[i]);
    const profileId = (cols[idCol] ?? "").trim();
    const profile = profileMap.get(profileId);
    if (!profile) continue;

    const rawSchemes = cols[schemesCol] ?? "";
    const note = notesCol >= 0 ? (cols[notesCol] ?? "").trim() : "";

    const reviewerSet = new Set(
      rawSchemes
        .split(/[;|,]/)
        .map(resolveSchemeId)
        .filter((x): x is string => Boolean(x))
    );

    const engineSet = new Set(
      matchCitizenToSchemes(profile).map((m) => m.scheme.id)
    );

    let profileAgreed = 0;
    for (const schemeId of allSchemeIds) {
      const revHas = reviewerSet.has(schemeId);
      const engHas = engineSet.has(schemeId);
      totalDecisions++;
      if (revHas === engHas) {
        totalAgreed++;
        profileAgreed++;
      } else {
        disagreements.push({
          profileId,
          schemeId,
          reviewerSaid: revHas ? "Eligible" : "Not Eligible",
          engineSaid: engHas ? "Eligible" : "Not Eligible",
          note: note || "—",
        });
      }
    }

    perProfileSummary.push({
      id: profileId,
      agreementPct: `${((profileAgreed / allSchemeIds.length) * 100).toFixed(1)}%`,
    });
  }

  const overallPct =
    totalDecisions > 0 ? ((totalAgreed / totalDecisions) * 100).toFixed(1) : "0.0";

  const outLines: string[] = [
    "# HaqSaathi Expert Review Comparison",
    "",
    `- **Date:** ${new Date().toISOString().split("T")[0]}`,
    `- **Reviewer Name:** ${reviewerName}`,
    `- **Reviewer Role:** ${reviewerRole}`,
    `- **Profiles Compared:** ${perProfileSummary.length}`,
    `- **Overall Agreement Rate (vs. Rules Engine):** ${overallPct}% (${totalAgreed}/${totalDecisions} scheme decisions)`,
    "",
    "## Per-Profile Agreement Rate",
    "",
    "| Profile | Agreement Rate |",
    "| :--- | :--- |",
    ...perProfileSummary.map((r) => `| ${r.id} | ${r.agreementPct} |`),
    "",
    "## Disagreements",
    "",
  ];

  if (disagreements.length === 0) {
    outLines.push("No disagreements between reviewer and rules engine.");
  } else {
    outLines.push(
      "| Profile | Scheme | Reviewer Said | Engine Said | Reviewer Note |",
      "| :--- | :--- | :--- | :--- | :--- |",
      ...disagreements.map(
        (d) =>
          `| ${d.profileId} | \`${d.schemeId}\` | ${d.reviewerSaid} | ${d.engineSaid} | ${d.note.replace(/\|/g, "\\|")} |`
      )
    );
  }

  const outPath = path.resolve(process.cwd(), "docs", "EXPERT-REVIEW.md");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, outLines.join("\n"), "utf8");
  console.log(`Wrote expert review comparison to ${outPath} (Overall agreement: ${overallPct}%)`);
}

main();
