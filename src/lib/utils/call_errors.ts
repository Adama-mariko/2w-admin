/** Message à afficher pour une erreur d’appel à `2w-api` (les messages de l’API sont déjà en français). */
export function callErrorMessage(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code: unknown }).code)
      : ""
  if (code === "functions/unavailable" || code === "functions/deadline-exceeded") {
    return "Pas de connexion au serveur. Réessayez."
  }
  if (code === "functions/permission-denied" || code === "functions/unauthenticated") {
    return "Action réservée à l’administration. Reconnectez-vous."
  }
  if (code === "functions/internal") return "Une erreur est survenue. Réessayez dans un instant."
  const message =
    typeof error === "object" && error !== null && "message" in error
      ? String((error as { message: unknown }).message)
      : ""
  // Les erreurs métier de l’API portent un message français lisible.
  return message && !/^(functions|firebase)/i.test(message) && message.length < 160
    ? message
    : "Une erreur est survenue. Réessayez."
}
