export type DashboardPeriod = "today" | "week" | "month" | "all"

export interface PeriodTotal {
  count: number
  total: number
}

/** Réponse de la fonction `adminStats` de 2w-api (paiements QR réussis, jamais les recharges). */
export interface AdminStats {
  today: PeriodTotal
  week: PeriodTotal
  month: PeriodTotal
  all: PeriodTotal
  /** Marchands validés ayant reçu au moins un paiement dans les 30 derniers jours. */
  activeMerchants: number
  validatedMerchants: number
  pendingMerchants: number
}

export interface DayBar {
  /** Début du jour (UTC) en millisecondes. */
  day: number
  /** « Mar 16 » */
  label: string
  count: number
  amount: number
}
