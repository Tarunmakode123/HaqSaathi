import { describe, expect, it } from "vitest";
import {
  matchCitizenToSchemes,
  parseSmsEligibilityCommand,
} from "./rules-engine";
import { CitizenProfile } from "@/types/haqsaathi";

interface BenchmarkCase {
  name: string;
  profile: CitizenProfile;
  mustInclude: string[];
  mustExclude: string[];
}

const BENCHMARK_PROFILES: BenchmarkCase[] = [
  {
    name: "64yo Widow Farm Worker in Maharashtra (Low Income)",
    profile: {
      age: 64,
      gender: "female",
      state: "Maharashtra",
      district: "Wardha",
      occupation: "daily_wage",
      annualIncomeInr: 72000,
      maritalStatus: "widowed",
      ownsLand: false,
      hasDisability: false,
    },
    mustInclude: ["ignoaps", "ignwps", "ladki-bahin-mh", "pm-jay", "pm-poshan-antyodaya"],
    mustExclude: ["pm-kisan", "igndps", "nsp-scholarship", "e-shram"],
  },
  {
    name: "42yo Small Farmer with Land in Maharashtra",
    profile: {
      age: 42,
      gender: "male",
      state: "Maharashtra",
      district: "Nashik",
      occupation: "farmer",
      annualIncomeInr: 140000,
      maritalStatus: "married",
      ownsLand: true,
      landAcres: 2,
      hasDisability: false,
    },
    mustInclude: ["pm-kisan", "namo-shetkari-mh", "pmfby", "pm-jay"],
    mustExclude: ["ignwps", "ladki-bahin-mh", "ignoaps"],
  },
  {
    name: "20yo Low-Income College Student in Madhya Pradesh",
    profile: {
      age: 20,
      gender: "female",
      state: "Madhya Pradesh",
      district: "Bhopal",
      occupation: "student",
      annualIncomeInr: 120000,
      maritalStatus: "single",
      ownsLand: false,
      hasDisability: false,
    },
    mustInclude: ["nsp-scholarship", "pm-jay", "pm-ujjwala"],
    mustExclude: ["ladki-bahin-mh", "ladli-behna-mp", "pm-kisan", "ignoaps"],
  },
  {
    name: "35yo Artisan with 60% Disability in Maharashtra",
    profile: {
      age: 35,
      gender: "male",
      state: "Maharashtra",
      district: "Nagpur",
      occupation: "artisan",
      annualIncomeInr: 95000,
      maritalStatus: "married",
      ownsLand: false,
      hasDisability: true,
      disabilityPercent: 60,
    },
    mustInclude: ["igndps", "pm-vishwakarma", "e-shram", "atal-pension", "pm-jay"],
    mustExclude: ["ignoaps", "ignwps", "pm-kisan"],
  },
  {
    name: "28yo Pregnant Woman in Madhya Pradesh",
    profile: {
      age: 28,
      gender: "female",
      state: "Madhya Pradesh",
      district: "Sehore",
      occupation: "homemaker",
      annualIncomeInr: 110000,
      maritalStatus: "married",
      ownsLand: false,
      hasDisability: false,
      isPregnantOrLactating: true,
    },
    mustInclude: ["pmmvy", "ladli-behna-mp", "pm-jay", "pm-ujjwala"],
    mustExclude: ["pm-kisan", "ladki-bahin-mh", "ignoaps"],
  },
  {
    name: "High-Income Urban Professional (Should be excluded from BPL schemes)",
    profile: {
      age: 34,
      gender: "male",
      state: "Maharashtra",
      district: "Mumbai",
      occupation: "self_employed",
      annualIncomeInr: 1200000,
      maritalStatus: "married",
      ownsLand: false,
      hasDisability: false,
    },
    mustInclude: ["atal-pension", "pm-surya-ghar"],
    mustExclude: ["pm-jay", "ignoaps", "ignwps", "pm-poshan-antyodaya"],
  },
];

describe("HaqSaathi Deterministic Rules Engine Accuracy Suite", () => {
  it("achieves 100% accuracy across expert-verified citizen profiles (target >90%)", () => {
    let totalChecks = 0;
    let passedChecks = 0;

    for (const testCase of BENCHMARK_PROFILES) {
      const matchedIds = new Set(
        matchCitizenToSchemes(testCase.profile).map((r) => r.scheme.id)
      );

      for (const expectedId of testCase.mustInclude) {
        totalChecks++;
        if (matchedIds.has(expectedId)) passedChecks++;
        expect(
          matchedIds.has(expectedId),
          `[${testCase.name}] expected ${expectedId}`
        ).toBe(true);
      }

      for (const excludedId of testCase.mustExclude) {
        totalChecks++;
        if (!matchedIds.has(excludedId)) passedChecks++;
        expect(
          matchedIds.has(excludedId),
          `[${testCase.name}] should exclude ${excludedId}`
        ).toBe(false);
      }
    }

    const accuracy = passedChecks / totalChecks;
    expect(accuracy).toBeGreaterThanOrEqual(0.9);
  });

  it("parses offline SMS command ELIGIBLE 64 F WIDOW correctly", () => {
    const profile = parseSmsEligibilityCommand("ELIGIBLE 64 F WIDOW");
    expect(profile).not.toBeNull();
    expect(profile?.age).toBe(64);
    expect(profile?.gender).toBe("female");
    expect(profile?.maritalStatus).toBe("widowed");

    const matches = matchCitizenToSchemes(profile!);
    const ids = matches.map((m) => m.scheme.id);
    expect(ids).toContain("ignwps");
    expect(ids).toContain("ignoaps");
  });
});
