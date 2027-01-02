export type TransactionStatus = "success" | "refused"

export type RefusalReason =
  | "wrong_pin"
  | "account_locked"
  | "account_blocked"
  | "pin_change_required"
  | "merchant_not_found"
  | "self_payment"
  | "amount_too_high"
  | "insufficient_funds"
  | "monthly_cap_reached"

export type TransactionFilter = "all" | "success" | "refused"

export type PeriodFilter = "all" | "today" | "7d" | "30d"

export interface TransactionRow {
  /** Identifiant du document (clé des tableaux). */
  id: string
  reference: string
  amount: number
  status: TransactionStatus
  reason: RefusalReason | null
  payerUid: string | null
  payerName: string
  merchantUid: string | null
  merchantName: string
  merchantCode: string
  createdAt: number
}
