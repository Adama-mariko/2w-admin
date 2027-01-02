import { httpsCallable } from "firebase/functions"
import { functions } from "#lib/config/firebase.ts"

/** Coupe toutes les sessions de l'admin (fonction `revokeAdminSessions` de 2w-api). */
export async function revokeSessionsService() {
  await httpsCallable<void, { ok: true }>(functions, "revokeAdminSessions")()
}
