import { collection, getDocs, orderBy, query } from "firebase/firestore"
import { firestore } from "#lib/config/firebase"
import type { UserRow } from "#lib/types/user"
import { statusOf } from "#lib/utils/users"

/** Tous les testeurs, du plus ancien au plus récent, avec la boutique des marchands validés. */
export async function listUsersService(): Promise<UserRow[]> {
  const [usersSnap, merchantsSnap] = await Promise.all([
    getDocs(query(collection(firestore, "users"), orderBy("createdAt", "asc"))),
    getDocs(collection(firestore, "merchants")),
  ])

  const shops = new Map<string, string>()
  for (const doc of merchantsSnap.docs) {
    const data = doc.data()
    if (data.status === "validated" && typeof data.shopName === "string") {
      shops.set(doc.id, data.shopName)
    }
  }

  return usersSnap.docs.map((doc) => {
    const d = doc.data()
    const balance = Number(d.balance ?? 0)
    const blocked = d.blocked === true
    return {
      uid: doc.id,
      name: String(d.name ?? ""),
      phone: String(d.phone ?? ""),
      userCode: String(d.userCode ?? ""),
      balance,
      blocked,
      status: statusOf({ blocked, balance }),
      shopName: shops.get(doc.id) ?? null,
      createdAt: typeof d.createdAt?.toMillis === "function" ? d.createdAt.toMillis() : 0,
    }
  })
}
