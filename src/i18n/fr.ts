// French = default language (contract §12B rule 8).
// To add a text: add the key here AND in en.ts.
export const fr = {
  // Welcome screen
  "welcome.create": "Créer un compte",
  "welcome.login": "Connexion",
  "welcome.note":
    "Service privé · Réservé aux Togolais (femmes 23+, hommes 26+)",
  "welcome.offline":
    "Impossible de se connecter. Vérifiez votre connexion internet et réessayez.",
  "welcome.retry": "Réessayer",
  "tiktok.follow": "Suivre TOGOLOVE sur TikTok",

  // Language screen
  "language.title": "Langue",
  "language.subtitle": "Choisissez la langue de l’application",
  "language.back": "← Réglages",

  // Settings screen
  "settings.back": "← Retour",
  "settings.title": "Réglages",
  "settings.legal": "Informations légales",
  "settings.terms": "Conditions d’utilisation",
  "settings.privacy": "Politique de confidentialité",
  "settings.refund": "Politique de remboursement",
  "settings.assistance": "Assistance",
  "settings.report": "Signaler un problème",
  "settings.support": "Écrire au support",
  "settings.preferences": "Préférences",
  "settings.language": "Langue",
  "settings.account": "Compte",
  "settings.logout": "Se déconnecter",
  "settings.loggingOut": "Déconnexion...",
  "settings.delete": "Supprimer mon compte",
  "settings.version": "TOGOLOVE · Version",
} as const;

export type TranslationKey = keyof typeof fr;
