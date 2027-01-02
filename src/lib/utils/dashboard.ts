import type { TransactionRow } from "#lib/types/transaction.ts"
import type { DashboardPeriod, DayBar } from "#lib/types/stats.ts"

const DAY = 86_400_000

export const dashboardPeriods: { id: DashboardPeriod; label: string }[] = [
  { id: "today", label: "Jour" },
  { id: "week", label: "Semaine" },
  { id: "month", label: "Mois" },
  { id: "all", label: "Tout" },
]

/**
 * Début de la période, comme côté serveur : jour, semaine (lundi) ou mois en heure de Lomé
 * (UTC). `null` pour « Tout ».
 */
export function dashboardPeriodStart(period: DashboardPeriod, now: number): number | null {
  const date = new Date(now)
  const startOfDay = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  switch (period) {
    case "today":
      return startOfDay
    case "week": {
      const sinceMonday = (date.getUTCDay() + 6) % 7
      return startOfDay - sinceMonday * DAY
    }
    case "month":
      return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1)
    case "all":
      return null
  }
}

/** Nombre de paiements refusés sur la période. */
export function refusedCount(rows: TransactionRow[], period: DashboardPeriod, now: number): number {
  const start = dashboardPeriodStart(period, now)
  return rows.filter(
    (row) => row.status === "refused" && (start === null || row.createdAt >= start),
  ).length
}

const weekdays = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"]
const months = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
]

/** Les 7 derniers jours (aujourd'hui compris) : nombre et montant des paiements réussis. */
export function lastSevenDays(rows: TransactionRow[], now: number): DayBar[] {
  const today = Math.floor(now / DAY) * DAY
  const bars: DayBar[] = Array.from({ length: 7 }, (_, index) => {
    const day = today - (6 - index) * DAY
    const date = new Date(day)
    return {
      day,
      label: `${weekdays[date.getUTCDay()]} ${date.getUTCDate()}`,
      count: 0,
      amount: 0,
    }
  })
  for (const row of rows) {
    if (row.status !== "success") continue
    const bar = bars[Math.floor((row.createdAt - bars[0].day) / DAY)]
    if (bar && row.createdAt >= bars[0].day && row.createdAt < today + DAY) {
      bar.count += 1
      bar.amount += row.amount
    }
  }
  return bars
}

/** « 16 – 22 décembre » (ou « 29 décembre – 4 janvier » à cheval sur deux mois). */
export function rangeLabel(bars: DayBar[]): string {
  const first = new Date(bars[0].day)
  const last = new Date(bars[bars.length - 1].day)
  const lastText = `${last.getUTCDate()} ${months[last.getUTCMonth()]}`
  return first.getUTCMonth() === last.getUTCMonth()
    ? `${first.getUTCDate()} – ${lastText}`
    : `${first.getUTCDate()} ${months[first.getUTCMonth()]} – ${lastText}`
}

const UNITS = [1_000, 5_000, 10_000, 25_000, 50_000, 100_000, 500_000, 1_000_000, 5_000_000]

/**
 * Le montant est tracé « × unité F » sur la même échelle que le nombre de paiements : on prend
 * la plus petite unité qui garde la barre du montant dans le graphique.
 */
export function amountUnit(bars: DayBar[]): number {
  const maxCount = Math.max(5, ...bars.map((bar) => bar.count))
  const maxAmount = Math.max(0, ...bars.map((bar) => bar.amount))
  return UNITS.find((unit) => maxAmount / unit <= maxCount) ?? UNITS[UNITS.length - 1]
}

/** Haut de l'axe : le plus grand nombre affiché, arrondi à un pas lisible. */
export function axisMax(bars: DayBar[], unit: number): number {
  const top = Math.max(1, ...bars.map((bar) => Math.max(bar.count, bar.amount / unit)))
  const step = top <= 5 ? 1 : top <= 10 ? 2 : top <= 25 ? 5 : top <= 50 ? 10 : 50
  return Math.ceil(top / step) * step
}

/** « il y a 2 h », « il y a 3 jours »… */
export function relativeTime(millis: number, now: number): string {
  const minutes = Math.max(0, Math.floor((now - millis) / 60_000))
  if (minutes < 1) return "à l’instant"
  if (minutes < 60) return `il y a ${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `il y a ${hours} h`
  const days = Math.floor(hours / 24)
  return `il y a ${days} jour${days > 1 ? "s" : ""}`
}
