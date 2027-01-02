/** Messages français pour les erreurs de connexion Firebase. */
export function authErrorMessage(code: string | undefined): string {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "E-mail ou mot de passe incorrect."
    case "auth/invalid-email":
      return "Cette adresse e-mail n’est pas valide."
    case "auth/user-disabled":
      return "Ce compte a été désactivé."
    case "auth/too-many-requests":
      return "Trop de tentatives. Réessayez dans quelques minutes."
    case "auth/network-request-failed":
      return "Pas de connexion. Vérifiez votre réseau."
    case "auth/weak-password":
      return "Le mot de passe est trop faible (8 caractères minimum, avec un chiffre)."
    case "auth/requires-recent-login":
      return "Pour votre sécurité, reconnectez-vous puis réessayez."
    default:
      return "Une erreur est survenue. Réessayez."
  }
}

/** Lit le code d’une erreur Firebase sans supposer sa forme. */
export function errorCode(error: unknown): string | undefined {
  return typeof error === "object" && error !== null && "code" in error
    ? String((error as { code: unknown }).code)
    : undefined
}
