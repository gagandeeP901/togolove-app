// French = default language (contract §12B rule 8).
// To add a text: add the key here AND in en.ts.
export const fr = {
  // Common
  "common.home": "← Accueil",

  // Welcome screen
  "welcome.create": "Créer un compte",
  "welcome.login": "Connexion",
  "welcome.note":
    "Service privé · Réservé aux Togolais (femmes 23+, hommes 26+)",
  "welcome.offline":
    "Impossible de se connecter. Vérifiez votre connexion internet et réessayez.",
  "welcome.retry": "Réessayer",
  "tiktok.follow": "Suivre TOGOLOVE sur TikTok",

  // Login screen
  "login.title": "Connexion",
  "login.subtitle": "Heureux de vous revoir",
  "login.email": "E-mail",
  "login.emailPlaceholder": "vous@exemple.com",
  "login.password": "Mot de passe",
  "login.forgot": "Mot de passe oublié ?",
  "login.submit": "Se connecter",
  "login.submitting": "Connexion...",
  "login.noAccount": "Pas encore de compte ?",
  "login.create": "Créer un compte",
  "login.invalidEmail": "Entrez une adresse e-mail valide.",
  "login.enterPassword": "Entrez votre mot de passe.",
  "login.badCredentials": "E-mail ou mot de passe incorrect.",
  "login.tooMany": "Trop de tentatives. Réessayez dans une minute.",
  "login.demoTitle": "Comptes de démonstration",
  "login.demoLine1": "Écrivez le statut avant le @, mot de passe au choix :",
  "login.demoLine3": "Mot de passe « wrongpass » = erreur de connexion.",

  // Register screen
  "register.title": "Créer un compte",
  "register.subtitle":
    "Réservé aux Togolais : femmes dès 23 ans, hommes dès 26 ans",
  "register.passwordHint": "8 caractères minimum.",
  "register.confirm": "Confirmer le mot de passe",
  "register.mismatch": "Les mots de passe ne correspondent pas.",
  "register.acceptThe": "J’accepte les",
  "register.acceptThePrivacy": "J’accepte la",
  "register.submit": "Créer mon compte",
  "register.submitting": "Création...",
  "register.haveAccount": "Déjà un compte ?",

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
