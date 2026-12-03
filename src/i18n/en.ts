import type { TranslationKey } from "./fr";

// English = second language. Every key of fr.ts must exist here.
export const en: Record<TranslationKey, string> = {
  // Common
  "common.home": "← Home",

  // Welcome screen
  "welcome.create": "Create an account",
  "welcome.login": "Log in",
  "welcome.note":
    "Private service · Reserved for Togolese citizens (women 23+, men 26+)",
  "welcome.offline":
    "Unable to connect. Check your internet connection and try again.",
  "welcome.retry": "Try again",
  "tiktok.follow": "Follow TOGOLOVE on TikTok",

  // Login screen
  "login.title": "Log in",
  "login.subtitle": "Good to see you again",
  "login.email": "E-mail",
  "login.emailPlaceholder": "you@example.com",
  "login.password": "Password",
  "login.forgot": "Forgot password?",
  "login.submit": "Log in",
  "login.submitting": "Logging in...",
  "login.noAccount": "No account yet?",
  "login.create": "Create an account",
  "login.invalidEmail": "Enter a valid e-mail address.",
  "login.enterPassword": "Enter your password.",
  "login.badCredentials": "Incorrect e-mail or password.",
  "login.tooMany": "Too many attempts. Try again in a minute.",
  "login.demoTitle": "Demo accounts",
  "login.demoLine1": "Write the status before the @, any password:",
  "login.demoLine3": "Password “wrongpass” = login error.",

  // Register screen
  "register.title": "Create an account",
  "register.subtitle":
    "Reserved for Togolese citizens: women from 23, men from 26",
  "register.passwordHint": "Minimum 8 characters.",
  "register.confirm": "Confirm password",
  "register.mismatch": "Passwords do not match.",
  "register.acceptThe": "I accept the",
  "register.acceptThePrivacy": "I accept the",
  "register.submit": "Create my account",
  "register.submitting": "Creating...",
  "register.haveAccount": "Already have an account?",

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
