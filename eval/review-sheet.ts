import fs from "node:fs";
import path from "node:path";
import { SCHEMES } from "@/data/schemes";
import { CitizenProfile } from "@/types/haqsaathi";

interface ProfileCase {
  id: string;
  description: string;
  source: string;
  profile: CitizenProfile;
}

function csvEscape(value: string | number | boolean | undefined | null): string {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function main() {
  const profilesPath = path.resolve(process.cwd(), "eval", "profiles.json");
  const profiles = JSON.parse(
    fs.readFileSync(profilesPath, "utf8")
  ) as ProfileCase[];

  const reviewDir = path.resolve(process.cwd(), "eval", "review");
  fs.mkdirSync(reviewDir, { recursive: true });

  // 1. Write blind reviewer-sheet.csv (no expected answers, no engine output)
  const headerMeta =
    "# Reviewer Name: <fill name>, Reviewer Role: <fill role (e.g. CSC Operator / Social Worker)>";
  const columns = [
    "id",
    "description",
    "age",
    "gender",
    "state",
    "district",
    "occupation",
    "annualIncomeInr",
    "maritalStatus",
    "ownsLand",
    "hasDisability",
    "official_pages_to_check",
    "reviewer_eligible_schemes",
    "reviewer_notes",
  ];

  const rows = profiles.map((p) =>
    [
      csvEscape(p.id),
      csvEscape(p.description),
      csvEscape(p.profile.age),
      csvEscape(p.profile.gender),
      csvEscape(p.profile.state),
      csvEscape(p.profile.district),
      csvEscape(p.profile.occupation),
      csvEscape(p.profile.annualIncomeInr),
      csvEscape(p.profile.maritalStatus),
      csvEscape(p.profile.ownsLand),
      csvEscape(p.profile.hasDisability),
      csvEscape(p.source),
      csvEscape(""),
      csvEscape(""),
    ].join(",")
  );

  const reviewerSheetPath = path.join(reviewDir, "reviewer-sheet.csv");
  fs.writeFileSync(
    reviewerSheetPath,
    [headerMeta, columns.join(","), ...rows].join("\n"),
    "utf8"
  );

  // 2. Write scheme-list.csv so the reviewer can reference scheme IDs or English names
  const schemeCols = ["scheme_id", "english_name", "official_url"];
  const schemeRows = SCHEMES.map((s) =>
    [
      csvEscape(s.id),
      csvEscape(s.name.en),
      csvEscape(s.officialUrl),
    ].join(",")
  );

  const schemeListPath = path.join(reviewDir, "scheme-list.csv");
  fs.writeFileSync(
    schemeListPath,
    [schemeCols.join(","), ...schemeRows].join("\n"),
    "utf8"
  );

  console.log(`Wrote blind reviewer sheet: ${reviewerSheetPath} (${profiles.length} profiles)`);
  console.log(`Wrote scheme reference list: ${schemeListPath} (${SCHEMES.length} schemes)`);
}

main();
