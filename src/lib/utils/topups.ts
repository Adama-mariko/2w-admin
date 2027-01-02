import type { TopUpRow } from "#lib/types/topup.ts"
import type { UserRow } from "#lib/types/user.ts"

/** Motif enregistré par l'API pour toute recharge. */
export const TOPUP_REASON = "Recharge World-Wallet"

const months = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
]

/** « 2026-12 » (heure de Lomé = UTC). */
export function monthKey(millis: number): string {
  const d = new Date(millis)
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`
}

/** « 2026-12 » → « Décembre 2026 ». */
export function monthLabel(key: string): string {
  const [year, month] = key.split("-")
  return `${months[Number(month) - 1] ?? key} ${year}`
}

/** Mois présents dans les recharges, du plus récent au plus ancien (pour le filtre). */
export function monthOptions(rows: TopUpRow[]): { key: string; label: string }[] {
  const keys = [...new Set(rows.map((row) => monthKey(row.createdAt)))].sort().reverse()
  return keys.map((key) => ({ key, label: monthLabel(key) }))
}

export function totalCredited(rows: TopUpRow[]): number {
  return rows.reduce((sum, row) => sum + row.amount, 0)
}

export function adminCount(rows: TopUpRow[]): number {
  return new Set(rows.map((row) => row.adminUid).filter(Boolean)).size
}

/** Testeurs encore à 0 F (hors comptes bloqués, qu'on ne recharge pas). */
export function usersToTopUp(users: UserRow[]): UserRow[] {
  return users.filter((user) => user.status === "not_funded")
}

const plain = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()

/** Cherche dans le nom, l'ID 2W et le numéro d'un testeur. */
export function matchesUserQuery(user: UserRow, query: string): boolean {
  const text = plain(query.trim())
  if (!text) return true
  const digits = query.replace(/\D/g, "")
  return (
    plain(user.name).includes(text) ||
    plain(user.userCode).includes(text) ||
    (digits.length > 0 && user.phone.replace(/\D/g, "").includes(digits))
  )
}
