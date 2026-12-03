import type { TranslationKey } from "./fr";

// English = second language. Every key of fr.ts must exist here.
export const en: Record<TranslationKey, string> = {
  // Welcome screen
  "welcome.create": "Create an account",
  "welcome.login": "Log in",
  "welcome.note":
    "Private service · Reserved for Togolese citizens (women 23+, men 26+)",
  "welcome.offline":
    "Unable to connect. Check your internet connection and try again.",
  "welcome.retry": "Try again",
  "tiktok.follow": "Follow TOGOLOVE on TikTok",

  // Language screen
  "language.title": "Language",
  "language.subtitle": "Choose the language of the app",
  "language.back": "← Settings",

  // Settings screen
  "settings.back": "← Back",
  "settings.title": "Settings",
  "settings.legal": "Legal information",
  "settings.terms": "Terms of use",
  "settings.privacy": "Privacy policy",
  "settings.refund": "Refund policy",
  "settings.assistance": "Support",
  "settings.report": "Report a problem",
  "settings.support": "Write to support",
  "settings.preferences": "Preferences",
  "settings.language": "Language",
  "settings.account": "Account",
  "settings.logout": "Log out",
  "settings.loggingOut": "Logging out...",
  "settings.delete": "Delete my account",
  "settings.version": "TOGOLOVE · Version",
};
