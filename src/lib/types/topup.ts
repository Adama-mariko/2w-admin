export interface TopUpRow {
  /** Identifiant du document (clé des tableaux). */
  id: string
  reference: string
  amount: number
  /** Le testeur crédité. */
  recipientUid: string
  /** L'administrateur qui a fait la recharge. */
  adminUid: string
  createdAt: number
}
