import { describe, expect, it } from "vitest"
import type { TransactionRow } from "#lib/types/transaction.ts"
import {
  amountUnit,
  axisMax,
  dashboardPeriodStart,
  lastSevenDays,
  rangeLabel,
  refusedCount,
  relativeTime,
} from "./dashboard.ts"

// Mercredi 22 décembre 2027 à 19:12 UTC.
const now = Date.UTC(2027, 11, 22, 19, 12)
const DAY = 86_400_000

const tx = (over: Partial<TransactionRow>): TransactionRow => ({
  id: "t",
  reference: "TX-1",
  amount: 5000,
  status: "success",
  reason: null,
  payerUid: "u",
  payerName: "A",
  merchantUid: "m",
  merchantName: "B",
  merchantCode: "2W-WW001",
  createdAt: now,
  ...over,
})

describe("dashboardPeriodStart", () => {
  it("jour, semaine (lundi), mois, tout", () => {
    expect(dashboardPeriodStart("today", now)).toBe(Date.UTC(2027, 11, 22))
    expect(dashboardPeriodStart("week", now)).toBe(Date.UTC(2027, 11, 20)) // lundi 20
    expect(dashboardPeriodStart("month", now)).toBe(Date.UTC(2027, 11, 1))
    expect(dashboardPeriodStart("all", now)).toBeNull()
  })
  it("un dimanche appartient à la semaine qui a commencé le lundi d'avant", () => {
    const sunday = Date.UTC(2027, 11, 26, 10)
    expect(dashboardPeriodStart("week", sunday)).toBe(Date.UTC(2027, 11, 20))
  })
})

describe("refusedCount", () => {
  it("compte les refusés de la période", () => {
    const rows = [
      tx({ status: "refused" }),
      tx({ status: "refused", createdAt: now - 5 * DAY }),
      tx({}),
    ]
    expect(refusedCount(rows, "today", now)).toBe(1)
    expect(refusedCount(rows, "all", now)).toBe(2)
  })
})

describe("lastSevenDays", () => {
  it("regroupe les paiements réussis par jour, refusés exclus", () => {
    const rows = [
      tx({ amount: 2000 }),
      tx({ amount: 3000 }),
      tx({ status: "refused", amount: 99999 }),
      tx({ createdAt: now - 2 * DAY, amount: 1000 }),
      tx({ createdAt: now - 10 * DAY }),
    ]
    const bars = lastSevenDays(rows, now)
    expect(bars).toHaveLength(7)
    expect(bars[6]).toMatchObject({ label: "Mer 22", count: 2, amount: 5000 })
    expect(bars[4]).toMatchObject({ count: 1, amount: 1000 })
    expect(bars.reduce((sum, bar) => sum + bar.count, 0)).toBe(3)
  })
  it("libellé de la plage", () => {
    expect(rangeLabel(lastSevenDays([], now))).toBe("16 – 22 décembre")
    expect(rangeLabel(lastSevenDays([], Date.UTC(2028, 0, 2)))).toBe("27 décembre – 2 janvier")
  })
})

describe("amountUnit / axisMax", () => {
  it("garde la barre du montant dans le graphique", () => {
    const small = lastSevenDays([tx({ amount: 4000 })], now)
    expect(amountUnit(small)).toBe(1_000)
    const big = lastSevenDays([tx({ amount: 900_000 })], now)
    expect(amountUnit(big)).toBe(500_000)
    expect(axisMax(small, 1_000)).toBeGreaterThanOrEqual(4)
  })
})

describe("relativeTime", () => {
  it("minutes, heures, jours", () => {
    expect(relativeTime(now, now)).toBe("à l’instant")
    expect(relativeTime(now - 5 * 60_000, now)).toBe("il y a 5 min")
    expect(relativeTime(now - 2 * 3_600_000, now)).toBe("il y a 2 h")
    expect(relativeTime(now - 3 * DAY, now)).toBe("il y a 3 jours")
  })
})
