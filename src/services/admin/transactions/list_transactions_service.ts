import { collection, getDocs, limit, orderBy, query, where } from "firebase/firestore"
import { firestore } from "#lib/config/firebase.ts"
import type { TransactionRow } from "#lib/types/transaction.ts"

/** Nombre maximal de paiements chargés (largement assez pour la phase de test). */
const MAX_ROWS = 2000

/** Tous les paiements par QR code (réussis et refusés), du plus récent au plus ancien. */
export async function listTransactionsService(): Promise<TransactionRow[]> {
  const snap = await getDocs(
    query(
      collection(firestore, "transactions"),
      where("type", "==", "qr_payment"),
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
      status: d.status === "success" ? "success" : "refused",
      reason: typeof d.reason === "string" ? d.reason : null,
      payerUid: typeof d.payerUid === "string" ? d.payerUid : null,
      payerName: String(d.payerName ?? ""),
      merchantUid: typeof d.merchantUid === "string" ? d.merchantUid : null,
      merchantName: String(d.merchantName ?? ""),
      merchantCode: String(d.merchantCode ?? ""),
      createdAt: typeof d.createdAt?.toMillis === "function" ? d.createdAt.toMillis() : 0,
    } as TransactionRow
  })
}
