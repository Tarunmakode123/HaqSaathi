export type Language = "en" | "hi" | "mr";

export type Gender = "male" | "female" | "other";

export type Occupation =
  | "farmer"
  | "daily_wage"
  | "artisan"
  | "student"
  | "street_vendor"
  | "self_employed"
  | "unemployed"
  | "homemaker"
  | "retired";

export type MaritalStatus = "single" | "married" | "widowed" | "divorced";

export interface CitizenProfile {
  age: number;
  gender: Gender;
  state: string;
  district: string;
  occupation: Occupation;
  annualIncomeInr: number;
  maritalStatus: MaritalStatus;
  ownsLand: boolean;
  landAcres?: number;
  hasDisability: boolean;
  disabilityPercent?: number;
  isBpl?: boolean;
  hasGirlChild?: boolean;
  girlChildAge?: number;
  isPregnantOrLactating?: boolean;
}

export interface SchemeRules {
  minAge?: number;
  maxAge?: number;
  genders?: Gender[];
  states?: string[]; // empty or undefined = all India
  occupations?: Occupation[];
  maxAnnualIncomeInr?: number;
  maritalStatuses?: MaritalStatus[];
  requiresLand?: boolean;
  maxLandAcres?: number;
  requiresDisability?: boolean;
  minDisabilityPercent?: number;
  requiresBpl?: boolean;
  requiresGirlChild?: boolean;
  maxGirlChildAge?: number;
  requiresPregnantOrLactating?: boolean;
}

export interface Scheme {
  id: string;
  slug: string;
  name: Record<Language, string>;
  category:
    | "pension"
    | "farmer"
    | "health"
    | "women"
    | "education"
    | "housing"
    | "livelihood";
  ministry: string;
  level: "central" | "state";
  stateCode?: string;
  benefitSummary: Record<Language, string>;
  benefitAmountInr: number | null;
  rules: SchemeRules;
  documentsRequired: Record<Language, string[]>;
  whereToApply: Record<Language, string>;
  deadlineInfo: Record<Language, string>;
  officialUrl: string;
  lastVerified: string;
  ragDetails: string;
}

export type MatchStatus = "eligible" | "likely" | "ineligible";

export interface EligibilityResult {
  scheme: Scheme;
  status: MatchStatus;
  confidence: number; // 0 to 1
  reasons: string[];
  missingCriteria: string[];
}

export type ApplicationStage =
  | "submitted"
  | "docs_received"
  | "docs_verified"
  | "under_review"
  | "approved"
  | "payment_started";

export interface ApplicationRecord {
  applicationId: string;
  schemeId: string;
  schemeName: Record<Language, string>;
  district: string;
  state: string;
  currentStage: ApplicationStage;
  missingDocument?: Record<Language, string>;
  nextAction: Record<Language, string>;
  sourceChannel: string;
  reminderConsent: boolean;
  updatedAt: string;
}

export interface CSCHandoffRecord {
  id: string;
  ticketCode: string;
  language: Language;
  state: string;
  district: string;
  reason: string;
  profileSummary: {
    ageBand: string;
    gender: Gender;
    occupation: Occupation;
    incomeBand: string;
    maritalStatus: MaritalStatus;
    hasDisability: boolean;
  };
  candidateSchemes: string[];
  status: "pending" | "assigned" | "resolved";
  createdAt: string;
}

export interface LetterExplanation {
  summary: string;
  letterType: string;
  keyReason: string;
  missingDocuments: string[];
  nextSteps: string[];
  deadline: string;
  suggestCscHandoff: boolean;
  disclaimer: string;
  fallback?: boolean;
  fallbackNotice?: string;
}
