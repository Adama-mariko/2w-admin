export type MerchantStatus = "pending" | "validated" | "rejected" | "suspended"

export type MerchantFilter = "pending" | "validated" | "rejected" | "all"

export interface MerchantRow {
  /** Identifiant du document : l'uid de l'utilisateur. Sert de clé aux tableaux. */
  id: string
  shopName: string
  location: string
  status: MerchantStatus
  /** Attribué à la validation seulement (ex. 2W-WW001). */
  merchantCode: string | null
  rejectionReason: string | null
  idFrontPath: string
  idBackPath: string
  photoPath: string
  createdAt: number
  ownerName: string
  ownerPhone: string
  ownerCode: string
  ownerCreatedAt: number
  /** Paiements reçus (validés et suspendus seulement). */
  paymentsCount: number
  paymentsTotal: number
}

export interface MerchantFileUrls {
  idFront: string | null
  idBack: string | null
  photo: string | null
}
