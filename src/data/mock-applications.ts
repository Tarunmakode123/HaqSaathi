import { ApplicationRecord, CSCHandoffRecord } from "@/types/haqsaathi";

export const INITIAL_APPLICATIONS: ApplicationRecord[] = [
  {
    applicationId: "HS-1042",
    schemeId: "ignwps",
    schemeName: {
      en: "Indira Gandhi National Widow Pension (IGNWPS)",
      hi: "इंदिरा गांधी राष्ट्रीय विधवा पेंशन योजना",
      mr: "इंदिरा गांधी राष्ट्रीय विधवा निवृत्तीवेतन योजना",
    },
    district: "Nagpur",
    state: "Maharashtra",
    currentStage: "docs_verified",
    missingDocument: {
      en: "Land / Income verification certificate from Tehsil",
      hi: "तहसील से आय / भूमि सत्यापन प्रमाण पत्र",
      mr: "तहसीलदार कार्यालयाचा उत्पन्न / जमीन पडताळणी दाखला",
    },
    nextAction: {
      en: "Submit the Tehsil income verification at your nearest CSC or Gram Panchayat within 10 days.",
      hi: "10 दिनों के भीतर अपने नजदीकी CSC या ग्राम पंचायत में तहसील आय सत्यापन जमा करें।",
      mr: "१० दिवसांच्या आत जवळच्या CSC केंद्रात किंवा ग्रामपंचायतीत उत्पन्नाचा दाखला जमा करा.",
    },
    sourceChannel: "State Social Welfare Portal + CSC Nagpur",
    reminderConsent: true,
    updatedAt: "2026-12-05T10:30:00Z",
  },
  {
    applicationId: "HS-2088",
    schemeId: "pm-kisan",
    schemeName: {
      en: "PM-KISAN Samman Nidhi",
      hi: "पीएम-किसान सम्मान निधि",
      mr: "पीएम-किसान सन्मान निधी",
    },
    district: "Nashik",
    state: "Maharashtra",
    currentStage: "payment_started",
    nextAction: {
      en: "Your installment of ₹2,000 has been released. Complete annual e-KYC before March to keep receiving installments.",
      hi: "आपकी ₹2,000 की किस्त जारी हो चुकी है। आगे की किस्तों के लिए मार्च से पहले e-KYC पूरा रखें।",
      mr: "तुमचा ₹2,000 चा हप्ता जमा झाला आहे. पुढील हप्त्यांसाठी मार्चपूर्वी e-KYC पूर्ण ठेवा.",
    },
    sourceChannel: "pmkisan.gov.in Official Sync",
    reminderConsent: true,
    updatedAt: "2026-12-07T08:15:00Z",
  },
  {
    applicationId: "HS-3190",
    schemeId: "ladki-bahin-mh",
    schemeName: {
      en: "Mukhyamantri Majhi Ladki Bahin Yojana (Maharashtra)",
      hi: "मुख्यमंत्री माझी लाडकी बहीण योजना (महाराष्ट्र)",
      mr: "मुख्यमंत्री माझी लाडकी बहीण योजना (महाराष्ट्र)",
    },
    district: "Pune",
    state: "Maharashtra",
    currentStage: "under_review",
    nextAction: {
      en: "Your documents are verified and currently under block committee review. Expected decision in 7–12 working days.",
      hi: "आपके दस्तावेज़ सत्यापित हो चुके हैं और अभी ब्लॉक समिति की समीक्षा में हैं। 7–12 कार्यदिवसों में निर्णय संभावित है।",
      mr: "तुमची कागदपत्रे तपासली गेली आहेत आणि सध्या तालुका समितीकडे पुनरावलोकनासाठी आहेत. ७–१२ दिवसांत निर्णय अपेक्षित आहे.",
    },
    sourceChannel: "ladakibahin.maharashtra.gov.in",
    reminderConsent: false,
    updatedAt: "2026-12-06T14:20:00Z",
  },
];

export const INITIAL_CSC_HANDOFFS: CSCHandoffRecord[] = [
  {
    id: "handoff-1",
    ticketCode: "CSC-MH-409",
    language: "mr",
    state: "Maharashtra",
    district: "Wardha",
    reason: "User unsure about 7/12 land joint-ownership split for PM-KISAN & Namo Shetkari",
    profileSummary: {
      ageBand: "55–64",
      gender: "female",
      occupation: "farmer",
      incomeBand: "Under ₹1,00,000",
      maritalStatus: "widowed",
      hasDisability: false,
    },
    candidateSchemes: ["pm-kisan", "namo-shetkari-mh", "ignwps", "ladki-bahin-mh"],
    status: "pending",
    createdAt: "2026-12-08T09:10:00Z",
  },
  {
    id: "handoff-2",
    ticketCode: "CSC-MP-118",
    language: "hi",
    state: "Madhya Pradesh",
    district: "Sehore",
    reason: "Rejection letter uploaded — needs Samagra ID correction at Janpad office",
    profileSummary: {
      ageBand: "65+",
      gender: "male",
      occupation: "daily_wage",
      incomeBand: "Under ₹1,00,000",
      maritalStatus: "married",
      hasDisability: true,
    },
    candidateSchemes: ["ignoaps", "igndps", "pm-jay"],
    status: "assigned",
    createdAt: "2026-12-07T16:45:00Z",
  },
];

export const DISTRICT_AWARENESS_STATS = [
  { state: "Maharashtra", district: "Nagpur", sessions: 412, avgMatched: 3.8, cscHandoffs: 34 },
  { state: "Maharashtra", district: "Wardha", sessions: 289, avgMatched: 4.1, cscHandoffs: 41 },
  { state: "Maharashtra", district: "Gadchiroli", sessions: 164, avgMatched: 4.5, cscHandoffs: 52 },
  { state: "Madhya Pradesh", district: "Sehore", sessions: 230, avgMatched: 3.4, cscHandoffs: 29 },
];
