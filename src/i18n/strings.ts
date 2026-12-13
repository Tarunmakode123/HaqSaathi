import { Language } from "@/types/haqsaathi";

export type TranslationEntry = Record<Language, string>;

export const STRINGS = {
  // Shared Navbar & Footer
  nav_brand_sub: {
    en: "Companion for Your Rights",
    hi: "आपके हक़ का साथी",
    mr: "तुमच्या हक्कांचा सोबती",
  },
  nav_ai_badge: {
    en: "AI Guide",
    hi: "AI मार्गदर्शक",
    mr: "AI मार्गदर्शक",
  },
  nav_home: {
    en: "Check Schemes",
    hi: "योजना जांचें",
    mr: "योजना तपासा",
  },
  nav_letter: {
    en: "Explain Letter",
    hi: "पत्र समझें",
    mr: "पत्र समजून घ्या",
  },
  nav_offline: {
    en: "Offline & SMS",
    hi: "ऑफलाइन / SMS",
    mr: "ऑफलाइन / SMS",
  },
  nav_track: {
    en: "Track Status",
    hi: "स्थिति देखें",
    mr: "स्थिती पहा",
  },
  nav_csc: {
    en: "CSC Help",
    hi: "CSC मदद",
    mr: "CSC मदत",
  },
  nav_privacy: {
    en: "No Aadhaar / Bank / OTP",
    hi: "आधार / बैंक / OTP नहीं",
    mr: "आधार / बँक / OTP नाही",
  },
  nav_mobile_aria: {
    en: "Mobile navigation",
    hi: "मोबाइल नेविगेशन",
    mr: "मोबाईल नेव्हिगेशन",
  },
  common_ok: {
    en: "OK",
    hi: "ठीक है",
    mr: "ठीक आहे",
  },
  common_listen: {
    en: "Listen",
    hi: "सुनें",
    mr: "ऐका",
  },
  voice_start: {
    en: "Speak Now",
    hi: "बोलकर बताएं",
    mr: "बोलून सांगा",
  },
  voice_stop: {
    en: "Stop",
    hi: "रुकें",
    mr: "थांबा",
  },
  voice_listening: {
    en: "Listening...",
    hi: "सुन रहा हूँ...",
    mr: "ऐकत आहे...",
  },
  footer_line1: {
    en: "HaqSaathi — Free for Citizens • Guidance Only (Final decisions rest with Government Departments)",
    hi: "हकसाथी — नागरिकों के लिए मुफ्त • केवल मार्गदर्शन (अंतिम फैसला सरकारी विभाग का होगा)",
    mr: "हकसाथी — नागरिकांसाठी मोफत • फक्त मार्गदर्शन (अंतिम निर्णय सरकारी विभागाचा असेल)",
  },
  footer_line2: {
    en: "Responsible AI: DPDP Act 2023 & NIST AI RMF • Never asks for Aadhaar, Bank Account, or OTP.",
    hi: "सुरक्षित AI: DPDP कानून 2023 के अनुसार • कभी आधार, बैंक खाता या OTP नहीं मांगता।",
    mr: "सुरक्षित AI: DPDP कायदा 2023 नुसार • कधीही आधार, बँक खाते किंवा OTP मागत नाही.",
  },

  // Explain My Letter Page (/letter)
  letter_title: {
    en: "Explain My Letter (OCR + Voice)",
    hi: "मेरा पत्र समझाएं (फोटो + आवाज)",
    mr: "माझे पत्र समजून घ्या (फोटो + आवाज)",
  },
  letter_subtitle: {
    en: "Upload a photo of any government notice or rejection letter, or paste its text. HaqSaathi explains it simply and tells you what to do next.",
    hi: "किसी भी सरकारी चिट्ठी या नामंजूरी पत्र की फोटो डालें या लिखा हुआ टेक्स्ट चिपकाएं। हकसाथी आसान भाषा में बताएगा कि आगे क्या करना है।",
    mr: "कोणत्याही सरकारी पत्राचा किंवा नामंजुरी पत्राचा फोटो टाका किंवा मजकूर पेस्ट करा. हकसाथी सोप्या भाषेत पुढील पावले सांगेल.",
  },
  letter_upload_prompt: {
    en: "Upload photo of government letter (JPG / PNG)",
    hi: "सरकारी पत्र की फोटो चुनें (JPG / PNG)",
    mr: "सरकारी पत्राचा फोटो निवडा (JPG / PNG)",
  },
  letter_upload_safety: {
    en: "Never upload Aadhaar or bank passbook photos",
    hi: "आधार कार्ड या बैंक पासबुक की फोटो कभी न डालें",
    mr: "आधार कार्ड किंवा बँक पासबुकचा फोटो कधीही टाकू नका",
  },
  letter_paste_label: {
    en: "Or paste / try sample notice text",
    hi: "या पत्र का टेक्स्ट लिखें / नमूना पत्र आज़माएं",
    mr: "किंवा पत्राचा मजकूर टाका / नमुना पत्र पहा",
  },
  letter_sample_btn: {
    en: "Use Sample Rejection Letter",
    hi: "नमूना नामंजूरी पत्र भरें",
    mr: "नमुना नामंजुरी पत्र वापरा",
  },
  letter_sample_text: {
    en: "Sub: Widow Pension Application #HS-1042 - Your application is kept on hold due to missing updated Tehsil Income Certificate. Please submit within 15 days.",
    hi: "विषय: विधवा पेंशन आवेदन #HS-1042 - तहसील से नया आय प्रमाण पत्र न मिलने के कारण आपका आवेदन रोका गया है। कृपया 15 दिनों के अंदर जमा करें।",
    mr: "विषय: विधवा पेन्शन अर्ज #HS-1042 - तहसीलदारांचा नवीन उत्पन्नाचा दाखला नसल्यामुळे तुमचा अर्ज थांबवला आहे. कृपया १५ दिवसांत जमा करा.",
  },
  letter_paste_placeholder: {
    en: "Paste letter text here...",
    hi: "यहाँ पत्र का टेक्स्ट लिखें या चिपकाएं...",
    mr: "येथे पत्राचा मजकूर लिहा किंवा पेस्ट करा...",
  },
  letter_submit_btn: {
    en: "Explain in Simple Words",
    hi: "आसान भाषा में समझाएं",
    mr: "सोप्या शब्दांत समजावून सांगा",
  },
  letter_loading: {
    en: "Reading Letter...",
    hi: "पत्र पढ़ा जा रहा है...",
    mr: "पत्र वाचत आहे...",
  },
  letter_error_fallback: {
    en: "Please wait a moment and try again.",
    hi: "कृपया कुछ सेकंड रुकें और फिर कोशिश करें।",
    mr: "कृपया थोडा वेळ थांबा आणि पुन्हा प्रयत्न करा.",
  },
  letter_key_reason: {
    en: "Key Reason:",
    hi: "मुख्य कारण:",
    mr: "मुख्य कारण:",
  },
  letter_deadline: {
    en: "Deadline:",
    hi: "अंतिम तारीख:",
    mr: "शेवटची मुदत:",
  },
  letter_docs_needed: {
    en: "Documents Needed",
    hi: "जरूरी कागज़ात",
    mr: "लागणारी कागदपत्रे",
  },
  letter_next_steps: {
    en: "What To Do Next",
    hi: "आगे क्या करें",
    mr: "पुढे काय करावे",
  },
  letter_connect_csc: {
    en: "Connect to Nearest CSC",
    hi: "नजदीकी CSC केंद्र से जुड़ें",
    mr: "जवळच्या CSC केंद्राशी जोडा",
  },
  letter_audio_next: {
    en: "Next steps:",
    hi: "आगे के कदम:",
    mr: "पुढील पावले:",
  },

  // Offline & SMS Page (/offline)
  offline_title: {
    en: "Offline & Feature-Phone Access (4-Layer Reach)",
    hi: "बिना इंटरनेट और साधारण फोन की सुविधा",
    mr: "इंटरनेटशिवाय आणि साध्या फोनसाठी सुविधा",
  },
  offline_subtitle: {
    en: "Built for citizens with basic phones or patchy internet: live SMS commands, missed-call voice callback, printable one-page scheme cards, and PWA offline saved packs.",
    hi: "साधारण फोन और कम नेटवर्क वाले लोगों के लिए: SMS कमांड, मिस्ड-कॉल सुविधा, छपे हुए योजना कार्ड और फोन में सेव ऑफलाइन पैक।",
    mr: "साध्या फोनसाठी आणि कमी नेटवर्क असलेल्या नागरिकांसाठी: SMS कमांड, मिस्ड-कॉल सुविधा, छापील योजना कार्ड आणि ऑफलाइन पॅक.",
  },
  offline_sms_heading: {
    en: "Live SMS Gateway Simulator (/api/webhooks/sms)",
    hi: "लाइव SMS जांच सिम्युलेटर (/api/webhooks/sms)",
    mr: "थेट SMS तपासणी सिम्युलेटर (/api/webhooks/sms)",
  },
  offline_sms_welcome: {
    en: "HaqSaathi SMS Gateway Ready. Try 'ELIGIBLE 64 F WIDOW' or 'STATUS HS-1042'.",
    hi: "हकसाथी SMS सेवा तैयार है। 'ELIGIBLE 64 F WIDOW' या 'STATUS HS-1042' भेजकर देखें।",
    mr: "हकसाथी SMS सेवा तयार आहे. 'ELIGIBLE 64 F WIDOW' किंवा 'STATUS HS-1042' पाठवून पहा.",
  },
  offline_sms_try_widow: {
    en: "Try: ELIGIBLE 64 F WIDOW",
    hi: "आज़माएं: ELIGIBLE 64 F WIDOW",
    mr: "तपासा: ELIGIBLE 64 F WIDOW",
  },
  offline_sms_try_farmer: {
    en: "Try: ELIGIBLE 40 M FARMER MH",
    hi: "आज़माएं: ELIGIBLE 40 M FARMER MH",
    mr: "तपासा: ELIGIBLE 40 M FARMER MH",
  },
  offline_sms_try_status: {
    en: "Try: STATUS HS-1042",
    hi: "आज़माएं: STATUS HS-1042",
    mr: "तपासा: STATUS HS-1042",
  },
  offline_sms_placeholder: {
    en: "Type SMS command...",
    hi: "SMS कमांड लिखें...",
    mr: "SMS कमांड लिहा...",
  },
  offline_sms_send: {
    en: "Send",
    hi: "भेजें",
    mr: "पाठवा",
  },
  offline_sms_no_reply: {
    en: "No reply received.",
    hi: "कोई जवाब नहीं मिला।",
    mr: "उत्तर मिळाले नाही.",
  },
  offline_missed_heading: {
    en: "Toll-Free Missed Call + Saved Offline Pack",
    hi: "टोल-फ्री मिस्ड कॉल और सेव ऑफलाइन पैक",
    mr: "टोल-फ्री मिस्ड कॉल आणि ऑफलाइन पॅक",
  },
  offline_missed_flow_title: {
    en: "Toll-Free Missed Call Flow (Planned)",
    hi: "टोल-फ्री मिस्ड कॉल सेवा (योजनाबद्ध)",
    mr: "टोल-फ्री मिस्ड कॉल सेवा (नियोजित)",
  },
  offline_demo_badge: {
    en: "Demo number, not live yet",
    hi: "डेमो नंबर, अभी लाइव नहीं",
    mr: "डेमो नंबर, सध्या सुरू नाही",
  },
  offline_missed_notice: {
    en: "Planned feature: 1800-XXX-HAQ1 is a demo number, not live yet.",
    hi: "योजनाबद्ध सुविधा: 1800-XXX-HAQ1 एक डेमो नंबर है, अभी लाइव नहीं है।",
    mr: "नियोजित सुविधा: 1800-XXX-HAQ1 हा डेमो नंबर आहे, सध्या थेट सुरू नाही.",
  },
  offline_missed_step1: {
    en: "1. Citizen gives a missed call to 1800-XXX-HAQ1 (Demo number, not live yet).",
    hi: "1. नागरिक 1800-XXX-HAQ1 पर मिस्ड कॉल देंगे (डेमो नंबर, अभी लाइव नहीं)।",
    mr: "१. नागरिक 1800-XXX-HAQ1 वर मिस्ड कॉल देतील (डेमो नंबर, सध्या सुरू नाही).",
  },
  offline_missed_step2: {
    en: "2. Planned: Automated IVR calls back in Hindi / Marathi.",
    hi: "2. योजनाबद्ध: अपने-आप हिंदी / मराठी में फोन वापस आएगा।",
    mr: "२. नियोजित: आपोआप हिंदी / मराठीत फोन परत येईल.",
  },
  offline_missed_step3: {
    en: "3. Planned: Asks 6–8 voice questions using the same rules engine & sends scheme summary via SMS.",
    hi: "3. योजनाबद्ध: आवाज में 6–8 आसान सवाल पूछकर SMS से योजनाओं की जानकारी भेजी जाएगी।",
    mr: "३. नियोजित: आवाजात ६–८ सोपे प्रश्न विचारून SMS द्वारे योजनांची माहिती पाठवली जाईल.",
  },
  offline_saved_heading: {
    en: "Saved Offline Scheme Pack (Device Storage / PWA)",
    hi: "फोन में सेव ऑफलाइन योजना पैक (PWA)",
    mr: "फोनमध्ये जतन केलेला ऑफलाइन पॅक (PWA)",
  },
  offline_saved_count_prefix: {
    en: "Saved",
    hi: "सेव की गई योजनाएं:",
    mr: "जतन केलेल्या योजना:",
  },
  offline_saved_count_middle: {
    en: "schemes on",
    hi: "तारीख:",
    mr: "तारीख:",
  },
  offline_saved_empty: {
    en: "No pack saved yet. Go to Check Schemes and click Save Offline Pack to store your matched schemes for offline viewing.",
    hi: "अभी कोई पैक सेव नहीं है। 'योजना जांचें' पर जाएं और बिना इंटरनेट देखने के लिए 'ऑफलाइन पैक सेव करें' दबाएं।",
    mr: "अजून कोणताही पॅक जतन केलेला नाही. 'योजना तपासा' वर जा आणि इंटरनेटशिवाय पाहण्यासाठी 'ऑफलाइन पॅक जतन करा' वर क्लिक करा.",
  },
  offline_print_heading: {
    en: "Printable One-Page Scheme Cards (CSCs, Panchayats, Anganwadis)",
    hi: "प्रिंट करने लायक एक-पन्ने के योजना कार्ड (CSC, पंचायत, आंगनवाड़ी)",
    mr: "प्रिंट करण्याजोगी एक-पानी योजना कार्डे (CSC, ग्रामपंचायत, अंगणवाडी)",
  },
  offline_print_sub: {
    en: "Clean print layout with official source and last-verified date.",
    hi: "आधिकारिक स्रोत और जांच की तारीख के साथ साफ प्रिंट कार्ड।",
    mr: "अधिकृत स्रोत आणि तपासलेल्या तारखेसह स्वच्छ प्रिंट कार्ड.",
  },
  offline_print_btn: {
    en: "Print Scheme Cards",
    hi: "योजना कार्ड प्रिंट करें",
    mr: "योजना कार्ड प्रिंट करा",
  },
  offline_card_verified: {
    en: "Verified:",
    hi: "जांचा गया:",
    mr: "तपासले:",
  },
  offline_card_docs: {
    en: "Documents:",
    hi: "कागज़ात:",
    mr: "कागदपत्रे:",
  },
  offline_card_apply: {
    en: "Apply at:",
    hi: "कहाँ आवेदन करें:",
    mr: "कोठे अर्ज करावा:",
  },
  offline_card_source: {
    en: "Official Source:",
    hi: "आधिकारिक वेबसाइट:",
    mr: "अधिकृत वेबसाईट:",
  },
  offline_card_free: {
    en: "Free Service (HaqSaathi)",
    hi: "मुफ्त सेवा (हकसाथी)",
    mr: "मोफत सेवा (हकसाथी)",
  },

  // Track Application Page (/track)
  track_title: {
    en: "Track Application Status",
    hi: "आवेदन की स्थिति देखें",
    mr: "अर्जाची स्थिती पहा",
  },
  track_subtitle: {
    en: "Enter your application ID to see exact stage, missing documents, and voice updates. Data is used only for status lookup.",
    hi: "अपना आवेदन नंबर डालें और जानें कि अर्जी किस चरण में है और कौन से कागज़ात बाकी हैं।",
    mr: "तुमचा अर्ज क्रमांक टाकून अर्जाचा टप्पा, अपूर्ण कागदपत्रे आणि आवाजातील माहिती पहा.",
  },
  track_demo_notice: {
    en: "Sample applications for demonstration. Real status would come from official government channels.",
    hi: "डेमो के लिए नमूना आवेदन। वास्तविक स्थिति आधिकारिक सरकारी पोर्टल से आएगी।",
    mr: "डेमोसाठी नमुना अर्ज. खरी स्थिती अधिकृत सरकारी पोर्टलवरून येईल.",
  },
  track_sample_prefix: {
    en: "Sample:",
    hi: "नमूना:",
    mr: "नमुना:",
  },
  track_input_placeholder: {
    en: "Enter Application ID (e.g. HS-1042)",
    hi: "आवेदन नंबर डालें (जैसे HS-1042)",
    mr: "अर्ज क्रमांक टाका (उदा. HS-1042)",
  },
  track_btn: {
    en: "Track",
    hi: "जांचें",
    mr: "तपासा",
  },
  track_loading: {
    en: "Checking...",
    hi: "जांच हो रही है...",
    mr: "तपासत आहे...",
  },
  track_not_found: {
    en: "Application ID not found. Try HS-1042, HS-2088, or HS-3190.",
    hi: "आवेदन नंबर नहीं मिला। कृपया HS-1042, HS-2088 या HS-3190 आज़माएं।",
    mr: "अर्ज क्रमांक सापडला नाही. कृपया HS-1042, HS-2088 किंवा HS-3190 तपासा.",
  },
  track_stage_submitted: {
    en: "Submitted",
    hi: "जमा हुआ",
    mr: "अर्ज सादर",
  },
  track_stage_docs_received: {
    en: "Docs Received",
    hi: "कागज़ मिले",
    mr: "कागदपत्रे मिळाली",
  },
  track_stage_docs_verified: {
    en: "Docs Verified",
    hi: "कागज़ जांचे गए",
    mr: "कागदपत्रे तपासली",
  },
  track_stage_under_review: {
    en: "Under Review",
    hi: "जांच जारी",
    mr: "तपासणी सुरू",
  },
  track_stage_approved: {
    en: "Approved",
    hi: "मंजूर",
    mr: "मंजूर",
  },
  track_stage_payment_started: {
    en: "Payment Started",
    hi: "भुगतान शुरू",
    mr: "पैसे जमा सुरू",
  },
  track_missing_doc: {
    en: "Missing Document Alert:",
    hi: "बाकी दस्तावेज़ की सूचना:",
    mr: "अपूर्ण कागदपत्र सूचना:",
  },
  track_next_action: {
    en: "Next Action:",
    hi: "अगला कदम:",
    mr: "पुढील पाऊल:",
  },
  track_source: {
    en: "Source:",
    hi: "स्रोत:",
    mr: "स्रोत:",
  },
  track_reminder_demo: {
    en: "Demo: reminders are not sent yet",
    hi: "डेमो: अभी रिमाइंडर नहीं भेजे जाते",
    mr: "डेमो: सध्या स्मरणपत्रे पाठवली जात नाहीत",
  },

  // CSC Handoff Page (/csc)
  csc_title: {
    en: "CSC Operator Handoff Queue & District Awareness Insights",
    hi: "CSC ऑपरेटर सहायता कतार और जिला जागरूकता जानकारी",
    mr: "CSC ऑपरेटर मदत रांग आणि जिल्हा जागरूकता माहिती",
  },
  csc_subtitle: {
    en: "Pre-filled citizen summaries allow Common Service Centre (CSC) operators to assist citizens faster without asking them to repeat their story. Zero Aadhaar, bank, or OTP data is ever stored.",
    hi: "पहले से तैयार सारांश से CSC ऑपरेटर नागरिकों की मदद जल्दी कर पाते हैं और बार-बार सवाल नहीं पूछने पड़ते। कोई आधार, बैंक या OTP सेव नहीं होता।",
    mr: "आधीच तयार सारांशामुळे CSC ऑपरेटर नागरिकांना लवकर मदत करू शकतात. आधार, बँक किंवा OTP माहिती कधीही साठवली जात नाही.",
  },
  csc_analytics_heading: {
    en: "Anonymous District Awareness Analytics (Sample Data)",
    hi: "जिला स्तर पर जागरूकता के आंकड़े (नमूना डेटा)",
    mr: "जिल्हास्तरीय जागरूकता आकडेवारी (नमुना डेटा)",
  },
  csc_analytics_notice: {
    en: "Sample data for demonstration. Live district counts will come from anonymised pilot usage.",
    hi: "डेमो के लिए नमूना डेटा। वास्तविक जिला आंकड़े पायलट उपयोग से आएंगे।",
    mr: "डेमोसाठी नमुना डेटा. प्रत्यक्ष जिल्हा आकडेवारी पायलट वापरातून येईल.",
  },
  csc_citizens_served: {
    en: "Citizens served:",
    hi: "नागरिकों की मदद:",
    mr: "नागरिकांना मदत:",
  },
  csc_avg_matched: {
    en: "Avg schemes matched:",
    hi: "औसत मिली योजनाएं:",
    mr: "सरासरी पात्र योजना:",
  },
  csc_handoffs_count: {
    en: "CSC handoffs:",
    hi: "CSC सहायता केस:",
    mr: "CSC मदत प्रकरणे:",
  },
  csc_queue_heading: {
    en: "Recent CSC Case Summaries (Demo Queue)",
    hi: "हाल के CSC सहायता केस (डेमो कतार)",
    mr: "अलीकडील CSC मदत प्रकरणे (डेमो रांग)",
  },
  csc_pii_free: {
    en: "PII-Free Summaries",
    hi: "बिना निजी जानकारी के सारांश",
    mr: "वैयक्तिक माहितीशिवाय सारांश",
  },
  csc_queue_notice: {
    en: "Demo-only handoff queue. Real CSC routing is planned for district pilot partners.",
    hi: "केवल डेमो सहायता कतार। वास्तविक CSC रूटिंग जिला पायलट में जोड़ी जाएगी।",
    mr: "फक्त डेमो मदत रांग. प्रत्यक्ष CSC रूटिंग जिल्हा पायलटमध्ये जोडले जाईल.",
  },
  csc_loading: {
    en: "Loading handoff queue...",
    hi: "सहायता कतार लोड हो रही है...",
    mr: "मदत रांग लोड होत आहे...",
  },
  csc_age_label: {
    en: "Age:",
    hi: "उम्र:",
    mr: "वय:",
  },
  csc_occupation_label: {
    en: "Occupation:",
    hi: "काम:",
    mr: "व्यवसाय:",
  },
  csc_income_label: {
    en: "Income:",
    hi: "आय:",
    mr: "उत्पन्न:",
  },
  csc_candidates_label: {
    en: "Candidate Schemes:",
    hi: "संभावित योजनाएं:",
    mr: "संभाव्य योजना:",
  },
  csc_general_check: {
    en: "General Check",
    hi: "सामान्य जांच",
    mr: "सामान्य तपासणी",
  },
} as const satisfies Record<string, TranslationEntry>;

export type StringKey = keyof typeof STRINGS;
