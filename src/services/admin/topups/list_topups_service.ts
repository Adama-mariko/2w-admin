import { collection, getDocs, limit, orderBy, query, where } from "firebase/firestore"
import { firestore } from "#lib/config/firebase.ts"
import type { TopUpRow } from "#lib/types/topup.ts"

/** Nombre maximal de recharges chargées (largement assez pour la phase de test). */
const MAX_ROWS = 2000

/** Toutes les recharges faites par l'admin, de la plus récente à la plus ancienne. */
export async function listTopUpsService(): Promise<TopUpRow[]> {
  const snap = await getDocs(
    query(
      collection(firestore, "transactions"),
      where("type", "==", "topup"),
      orderBy("createdAt", "desc"),
      limit(MAX_ROWS),
    ),
  )
  return snap.docs.map((doc) => {
    const d = doc.data()
    return {
      id: doc.id,
      reference: String(d.reference ?? ""),
      amount: Number(d.amount ?? 0),
      recipientUid: String(d.recipientUid ?? ""),
      adminUid: String(d.adminUid ?? ""),
      createdAt: typeof d.createdAt?.toMillis === "function" ? d.createdAt.toMillis() : 0,
    }
  })
}
