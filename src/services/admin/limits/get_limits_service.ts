import { httpsCallable } from "firebase/functions"
import { functions } from "#lib/config/firebase.ts"
import type { Limits } from "#lib/types/limits.ts"

/** Plafonds V1 lus côté serveur (`config/limits` n'est pas lisible depuis le navigateur). */
export async function getLimitsService(): Promise<Limits> {
  const call = httpsCallable<void, Limits>(functions, "getLimits")
  return (await call()).data
}
