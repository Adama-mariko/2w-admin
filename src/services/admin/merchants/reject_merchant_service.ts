import { httpsCallable } from "firebase/functions"
import { functions } from "#lib/config/firebase.ts"

/** Refuse la demande avec un motif (obligatoire) que le marchand verra dans l'app. */
export async function rejectMerchantService(merchantUid: string, reason: string): Promise<void> {
  const call = httpsCallable<{ merchantUid: string; reason: string }, unknown>(
    functions,
    "rejectMerchant",
  )
  await call({ merchantUid, reason })
}
