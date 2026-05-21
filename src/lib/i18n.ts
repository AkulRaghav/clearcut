// src/lib/i18n.ts — Lightweight i18n for SSC CGL platform
// SSC CGL is conducted in English and Hindi officially

export type Locale = "en" | "hi";

const translations: Record<Locale, Record<string, string>> = {
  en: {
    // Navigation
    "nav.overview": "Overview",
    "nav.prelims": "Prelims",
    "nav.mains": "Mains",
    "nav.mockPapers": "Mock Papers",
    "nav.pyq": "PYQs",
    "nav.scoreLog": "Score Log",
    "nav.aiAssistant": "AI Assistant",
    "nav.profile": "Profile",
    "nav.signOut": "Sign out",

    // Dashboard
    "dash.welcome": "Welcome back",
    "dash.takeMock": "Take a Mock",
    "dash.askAI": "Ask AI",
    "dash.changeLang": "हिंदी",
    "dash.prelimsDone": "Prelims Done",
    "dash.mainsDone": "Mains Done",
    "dash.mockPapers": "Mock Papers",
    "dash.pyqsSolved": "PYQs Solved",
    "dash.studyStreak": "Study Streak",
    "dash.days": "days",
    "dash.overallProgress": "Overall Syllabus Completion",
    "dash.examPhases": "Exam Phases",
    "dash.recentMocks": "Recent Mock Tests",
    "dash.viewAll": "View all",
    "dash.noMocks": "No mock tests logged yet.",
    "dash.addFirst": "Add your first test →",

    // Mock Papers
    "mock.title": "Mock Papers",
    "mock.subtitle": "Practice with timed tests, negative marking, and detailed solutions.",
    "mock.history": "Attempt History",
    "mock.noPapers": "No papers available",
    "mock.start": "Start Test",
    "mock.retry": "Retry Test",
    "mock.allPapers": "All Papers",
    "mock.fullLength": "Full Length",

    // PYQ
    "pyq.title": "Previous Year Questions",
    "pyq.subtitle": "Solve, track, and master PYQs.",
    "pyq.available": "questions available",
    "pyq.noQuestions": "No questions found",
    "pyq.search": "Search questions...",

    // Chat
    "chat.title": "ClearCut AI",
    "chat.subtitle": "Your SSC CGL Mentor",
    "chat.placeholder": "Ask anything about SSC CGL...",
    "chat.newChat": "+ New Chat",
    "chat.welcome": "What can I help you with?",
    "chat.welcomeSub": "I'm your personalized SSC CGL mentor. Ask me anything about preparation, concepts, or strategy.",

    // Common
    "common.loading": "Loading...",
    "common.solved": "Solved",
    "common.unsolved": "Unsolved",
    "common.revision": "Revision",
    "common.important": "Important",
    "common.easy": "Easy",
    "common.medium": "Medium",
    "common.hard": "Hard",
  },
  hi: {
    // Navigation
    "nav.overview": "अवलोकन",
    "nav.prelims": "प्रीलिम्स",
    "nav.mains": "मेन्स",
    "nav.mockPapers": "मॉक पेपर",
    "nav.pyq": "पिछले वर्ष के प्रश्न",
    "nav.scoreLog": "स्कोर लॉग",
    "nav.aiAssistant": "AI सहायक",
    "nav.profile": "प्रोफ़ाइल",
    "nav.signOut": "साइन आउट",

    // Dashboard
    "dash.welcome": "वापसी पर स्वागत है",
    "dash.takeMock": "मॉक दें",
    "dash.askAI": "AI से पूछें",
    "dash.changeLang": "English",
    "dash.prelimsDone": "प्रीलिम्स पूर्ण",
    "dash.mainsDone": "मेन्स पूर्ण",
    "dash.mockPapers": "मॉक पेपर",
    "dash.pyqsSolved": "PYQ हल किए",
    "dash.studyStreak": "अध्ययन स्ट्रीक",
    "dash.days": "दिन",
    "dash.overallProgress": "कुल पाठ्यक्रम प्रगति",
    "dash.examPhases": "परीक्षा चरण",
    "dash.recentMocks": "हाल के मॉक टेस्ट",
    "dash.viewAll": "सभी देखें",
    "dash.noMocks": "अभी तक कोई मॉक टेस्ट नहीं।",
    "dash.addFirst": "पहला टेस्ट जोड़ें →",

    // Mock Papers
    "mock.title": "मॉक पेपर",
    "mock.subtitle": "समयबद्ध परीक्षा, नकारात्मक अंकन, और विस्तृत समाधान के साथ अभ्यास करें।",
    "mock.history": "प्रयास इतिहास",
    "mock.noPapers": "कोई पेपर उपलब्ध नहीं",
    "mock.start": "टेस्ट शुरू करें",
    "mock.retry": "पुनः प्रयास",
    "mock.allPapers": "सभी पेपर",
    "mock.fullLength": "पूर्ण लंबाई",

    // PYQ
    "pyq.title": "पिछले वर्ष के प्रश्न",
    "pyq.subtitle": "हल करें, ट्रैक करें, और PYQ में महारत हासिल करें।",
    "pyq.available": "प्रश्न उपलब्ध",
    "pyq.noQuestions": "कोई प्रश्न नहीं मिला",
    "pyq.search": "प्रश्न खोजें...",

    // Chat
    "chat.title": "ClearCut AI",
    "chat.subtitle": "आपका SSC CGL मेंटर",
    "chat.placeholder": "SSC CGL के बारे में कुछ भी पूछें...",
    "chat.newChat": "+ नई चैट",
    "chat.welcome": "मैं आपकी कैसे मदद कर सकता हूँ?",
    "chat.welcomeSub": "मैं आपका व्यक्तिगत SSC CGL मेंटर हूँ। तैयारी, अवधारणाओं या रणनीति के बारे में कुछ भी पूछें।",

    // Common
    "common.loading": "लोड हो रहा है...",
    "common.solved": "हल किया",
    "common.unsolved": "अनसुलझा",
    "common.revision": "पुनरावृत्ति",
    "common.important": "महत्वपूर्ण",
    "common.easy": "आसान",
    "common.medium": "मध्यम",
    "common.hard": "कठिन",
  },
};

export function t(key: string, locale: Locale = "en"): string {
  return translations[locale]?.[key] || translations.en[key] || key;
}

export function getLocaleFromStorage(): Locale {
  if (typeof window === "undefined") return "en";
  return (localStorage.getItem("locale") as Locale) || "en";
}

export function setLocaleToStorage(locale: Locale) {
  localStorage.setItem("locale", locale);
}
