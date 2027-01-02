import {
  collection,
  count,
  getAggregateFromServer,
  getDocs,
  orderBy,
  query,
  sum,
  where,
  type DocumentData,
} from "firebase/firestore"
import { firestore } from "#lib/config/firebase.ts"
import type { MerchantRow, MerchantStatus } from "#lib/types/merchant.ts"

const millis = (value: unknown): number =>
  typeof (value as { toMillis?: () => number })?.toMillis === "function"
    ? (value as { toMillis: () => number }).toMillis()
    : 0

/** Nombre et total des paiements reçus par un marchand (paiements réussis seulement). */
async function paymentsOf(uid: string): Promise<{ count: number; total: number }> {
  const snap = await getAggregateFromServer(
    query(
      collection(firestore, "transactions"),
      where("merchantUid", "==", uid),
      where("status", "==", "success"),
    ),
    { count: count(), total: sum("amount") },
  )
  const data = snap.data()
  return { count: data.count, total: data.total ?? 0 }
}

/** Toutes les demandes marchand, les plus récentes d'abord, avec leur responsable. */
export async function listMerchantsService(): Promise<MerchantRow[]> {
  const [merchantsSnap, usersSnap] = await Promise.all([
    getDocs(query(collection(firestore, "merchants"), orderBy("createdAt", "desc"))),
    getDocs(collection(firestore, "users")),
  ])
  const users = new Map<string, DocumentData>()
  for (const doc of usersSnap.docs) users.set(doc.id, doc.data())

  return Promise.all(
    merchantsSnap.docs.map(async (doc) => {
      const d = doc.data()
      const owner = users.get(doc.id) ?? {}
      const status = d.status as MerchantStatus
      const hasSales = status === "validated" || status === "suspended"
      const payments = hasSales ? await paymentsOf(doc.id) : { count: 0, total: 0 }
      return {
        id: doc.id,
        shopName: String(d.shopName ?? ""),
        location: String(d.location ?? ""),
        status,
        merchantCode: typeof d.merchantCode === "string" ? d.merchantCode : null,
        rejectionReason: typeof d.rejectionReason === "string" ? d.rejectionReason : null,
        idFrontPath: String(d.idFrontPath ?? ""),
        idBackPath: String(d.idBackPath ?? ""),
        photoPath: String(d.photoPath ?? ""),
        createdAt: millis(d.createdAt),
        ownerName: String(owner.name ?? ""),
        ownerPhone: String(owner.phone ?? ""),
        ownerCode: String(owner.userCode ?? ""),
        ownerCreatedAt: millis(owner.createdAt),
        paymentsCount: payments.count,
        paymentsTotal: payments.total,
      } satisfies MerchantRow
    }),
  )
}
