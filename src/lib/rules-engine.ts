import { SCHEMES } from "@/data/schemes";
import { CitizenProfile, EligibilityResult, Scheme } from "@/types/haqsaathi";

/**
 * Evaluates hard eligibility rules deterministically so numbers (age, income, land)
 * are never guessed by an LLM.
 */
export function evaluateScheme(
  profile: CitizenProfile,
  scheme: Scheme
): EligibilityResult {
  const { rules } = scheme;
  const reasons: string[] = [];
  const missingCriteria: string[] = [];
  let hardFail = false;

  if (rules.minAge !== undefined) {
    if (profile.age < rules.minAge) {
      hardFail = true;
      missingCriteria.push(`Minimum age is ${rules.minAge} (yours: ${profile.age})`);
    } else {
      reasons.push(`Age ${profile.age} meets minimum ${rules.minAge}`);
    }
  }

  if (rules.maxAge !== undefined) {
    if (profile.age > rules.maxAge) {
      hardFail = true;
      missingCriteria.push(`Maximum age is ${rules.maxAge} (yours: ${profile.age})`);
    } else {
      reasons.push(`Age ${profile.age} is within limit ${rules.maxAge}`);
    }
  }

  if (rules.genders && rules.genders.length > 0) {
    if (!rules.genders.includes(profile.gender)) {
      hardFail = true;
      missingCriteria.push(`Restricted to gender: ${rules.genders.join(", ")}`);
    } else {
      reasons.push(`Gender matches scheme requirement`);
    }
  }

  if (rules.states && rules.states.length > 0) {
    const normalizedState = profile.state.trim().toLowerCase();
    const matchesState = rules.states.some(
      (s) => s.toLowerCase() === normalizedState
    );
    if (!matchesState) {
      hardFail = true;
      missingCriteria.push(`State scheme for ${rules.states.join(", ")}`);
    } else {
      reasons.push(`State (${profile.state}) matches`);
    }
  }

  if (rules.occupations && rules.occupations.length > 0) {
    if (!rules.occupations.includes(profile.occupation)) {
      hardFail = true;
      missingCriteria.push(
        `For occupations: ${rules.occupations.join(", ")}`
      );
    } else {
      reasons.push(`Occupation (${profile.occupation}) qualifies`);
    }
  }

  if (rules.maxAnnualIncomeInr !== undefined) {
    if (profile.annualIncomeInr > rules.maxAnnualIncomeInr) {
      hardFail = true;
      missingCriteria.push(
        `Annual family income must be ≤ ₹${rules.maxAnnualIncomeInr.toLocaleString("en-IN")}`
      );
    } else {
      reasons.push(
        `Income ₹${profile.annualIncomeInr.toLocaleString("en-IN")} is within ₹${rules.maxAnnualIncomeInr.toLocaleString("en-IN")} limit`
      );
    }
  }

  if (rules.maritalStatuses && rules.maritalStatuses.length > 0) {
    if (!rules.maritalStatuses.includes(profile.maritalStatus)) {
      hardFail = true;
      missingCriteria.push(
        `Requires marital status: ${rules.maritalStatuses.join(", ")}`
      );
    } else {
      reasons.push(`Marital status (${profile.maritalStatus}) matches`);
    }
  }

  if (rules.requiresLand) {
    if (!profile.ownsLand) {
      hardFail = true;
      missingCriteria.push("Requires cultivable land ownership");
    } else {
      reasons.push("Land ownership criterion met");
    }
  }

  if (rules.requiresDisability) {
    if (!profile.hasDisability) {
      hardFail = true;
      missingCriteria.push("Requires certified disability");
    } else if (
      rules.minDisabilityPercent !== undefined &&
      profile.disabilityPercent !== undefined &&
      profile.disabilityPercent < rules.minDisabilityPercent
    ) {
      hardFail = true;
      missingCriteria.push(
        `Requires at least ${rules.minDisabilityPercent}% disability`
      );
    } else {
      reasons.push("Disability criterion met");
    }
  }

  if (rules.requiresGirlChild) {
    if (!profile.hasGirlChild) {
      hardFail = true;
      missingCriteria.push("Requires girl child in family");
    } else if (
      rules.maxGirlChildAge !== undefined &&
      profile.girlChildAge !== undefined &&
      profile.girlChildAge > rules.maxGirlChildAge
    ) {
      hardFail = true;
      missingCriteria.push(
        `Girl child must be under ${rules.maxGirlChildAge} years`
      );
    } else {
      reasons.push("Girl child criterion met");
    }
  }

  if (rules.requiresPregnantOrLactating) {
    if (!profile.isPregnantOrLactating) {
      hardFail = true;
      missingCriteria.push("For pregnant or lactating mothers");
    } else {
      reasons.push("Maternity criterion met");
    }
  }

  if (hardFail) {
    return {
      scheme,
      status: "ineligible",
      confidence: 0,
      reasons,
      missingCriteria,
    };
  }

  // Soft uncertainty check: if disability percent or BPL status wasn't explicitly confirmed
  let confidence = 0.96;
  if (rules.requiresDisability && profile.disabilityPercent === undefined) {
    confidence = 0.78;
    reasons.push("Verify disability percentage (≥40%/80%) at CSC");
  }
  if (
    rules.maxAnnualIncomeInr !== undefined &&
    profile.annualIncomeInr > rules.maxAnnualIncomeInr * 0.85
  ) {
    confidence = Math.min(confidence, 0.82);
    reasons.push("Income is close to ceiling — verify certificate at CSC");
  }

  return {
    scheme,
    status: confidence >= 0.85 ? "eligible" : "likely",
    confidence,
    reasons,
    missingCriteria: [],
  };
}

export function matchCitizenToSchemes(
  profile: CitizenProfile,
  schemeList: Scheme[] = SCHEMES
): EligibilityResult[] {
  const results = schemeList
    .map((scheme) => evaluateScheme(profile, scheme))
    .filter((res) => res.status !== "ineligible");

  // Rank by status (eligible first), then state-specific relevance, then benefit amount
  return results.sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === "eligible" ? -1 : 1;
    }
    const amtA = a.scheme.benefitAmountInr ?? 0;
    const amtB = b.scheme.benefitAmountInr ?? 0;
    return amtB - amtA;
  });
}

/**
 * Parses compact offline SMS queries like:
 * "ELIGIBLE 64 F WIDOW" or "ELIGIBLE 45 M FARMER MH"
 */
export function parseSmsEligibilityCommand(
  rawText: string
): CitizenProfile | null {
  const tokens = rawText.trim().toUpperCase().split(/\s+/);
  if (tokens[0] !== "ELIGIBLE" || tokens.length < 3) {
    return null;
  }

  const age = parseInt(tokens[1], 10);
  if (Number.isNaN(age) || age < 1 || age > 120) {
    return null;
  }

  const genderToken = tokens[2];
  const gender =
    genderToken === "F" || genderToken === "FEMALE"
      ? "female"
      : genderToken === "M" || genderToken === "MALE"
      ? "male"
      : "other";

  const rest = tokens.slice(3);
  const isWidow = rest.includes("WIDOW") || rest.includes("WIDOWED");
  const isFarmer = rest.includes("FARMER") || rest.includes("KISAN");
  const isStudent = rest.includes("STUDENT");
  const isArtisan = rest.includes("ARTISAN");
  const isDisabled = rest.includes("PWD") || rest.includes("DISABLED");
  const isMH = rest.includes("MH") || rest.includes("MAHARASHTRA");
  const isMP = rest.includes("MP");

  return {
    age,
    gender,
    state: isMH ? "Maharashtra" : isMP ? "Madhya Pradesh" : "Maharashtra",
    district: "General",
    occupation: isFarmer
      ? "farmer"
      : isStudent
      ? "student"
      : isArtisan
      ? "artisan"
      : "daily_wage",
    annualIncomeInr: 80000,
    maritalStatus: isWidow ? "widowed" : "married",
    ownsLand: isFarmer,
    hasDisability: isDisabled,
    disabilityPercent: isDisabled ? 50 : undefined,
  };
}
