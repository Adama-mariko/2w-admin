import type {
  PeriodFilter,
  RefusalReason,
  TransactionFilter,
  TransactionRow,
} from "#lib/types/transaction.ts"

export const PAGE_SIZE = 10
const DAY = 86_400_000

export const refusalLabels: Record<RefusalReason, string> = {
  wrong_pin: "PIN incorrect",
  account_locked: "compte verrouillé",
  account_blocked: "compte bloqué",
  pin_change_required: "PIN à changer",
  merchant_not_found: "marchand non validé",
  self_payment: "auto-paiement",
  amount_too_high: "plafond dépassé",
  insufficient_funds: "solde insuffisant",
  monthly_cap_reached: "plafond mensuel atteint",
}

/** « Réussi » ou « Refusé · PIN incorrect ». */
export function statusLabel(transaction: Pick<TransactionRow, "status" | "reason">): string {
  if (transaction.status === "success") return "Réussi"
  const reason = transaction.reason ? refusalLabels[transaction.reason] : null
  return reason ? `Refusé · ${reason}` : "Refusé"
}

export const periodLabels: Record<PeriodFilter, string> = {
  all: "Tout",
  today: "Aujourd’hui",
  "7d": "7 derniers jours",
  "30d": "30 derniers jours",
}

/** Début de la période (UTC, comme l'heure de Lomé), ou `null` pour « Tout ». */
export function periodStart(period: PeriodFilter, now: number): number | null {
  if (period === "all") return null
  const startOfToday = now - (now % DAY)
  if (period === "today") return startOfToday
  return startOfToday - (period === "7d" ? 6 : 29) * DAY
}

export function matchesPeriod(row: TransactionRow, period: PeriodFilter, now: number): boolean {
  const start = periodStart(period, now)
  return start === null || row.createdAt >= start
}

export function matchesStatus(row: TransactionRow, filter: TransactionFilter): boolean {
  return filter === "all" || row.status === filter
}

const plain = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()

/** Cherche dans le client, le marchand et la référence. */
export function matchesTransactionSearch(row: TransactionRow, query: string): boolean {
  const text = plain(query.trim())
  if (!text) return true
  return [row.payerName, row.merchantName, row.merchantCode, row.reference].some((field) =>
    plain(field).includes(text),
  )
}

export function pageCount(total: number, size = PAGE_SIZE): number {
  return Math.max(1, Math.ceil(total / size))
}

export function paginate<T>(rows: T[], page: number, size = PAGE_SIZE): T[] {
  const start = (page - 1) * size
  return rows.slice(start, start + size)
}

/** Marchands présents dans la liste, sans doublon, triés par nom (pour le filtre). */
export function merchantOptions(rows: TransactionRow[]): { uid: string; name: string }[] {
  const byUid = new Map<string, string>()
  for (const row of rows) {
    if (row.merchantUid && row.merchantName) byUid.set(row.merchantUid, row.merchantName)
  }
  return [...byUid.entries()]
    .map(([uid, name]) => ({ uid, name }))
    .sort((a, b) => a.name.localeCompare(b.name, "fr"))
}
