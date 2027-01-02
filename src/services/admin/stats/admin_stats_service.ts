import { httpsCallable } from "firebase/functions"
import { functions } from "#lib/config/firebase.ts"
import type { AdminStats } from "#lib/types/stats.ts"

/** Chiffres du tableau de bord, calculés par le serveur (agrégations Firestore). */
export async function adminStatsService(): Promise<AdminStats> {
  const call = httpsCallable<void, AdminStats>(functions, "adminStats")
  return (await call()).data
}
