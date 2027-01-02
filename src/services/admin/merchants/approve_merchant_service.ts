import { httpsCallable } from "firebase/functions"
import { functions } from "#lib/config/firebase.ts"

/** Valide la demande : l'API attribue l'ID marchand et prévient le marchand. */
export async function approveMerchantService(
  merchantUid: string,
): Promise<{ merchantCode: string }> {
  const call = httpsCallable<{ merchantUid: string }, { merchantCode: string }>(
    functions,
    "approveMerchant",
  )
  return (await call({ merchantUid })).data
}
