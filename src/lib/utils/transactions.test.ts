import { describe, expect, it } from "vitest"
import type { TransactionRow } from "#lib/types/transaction.ts"
import { toCsv } from "./csv.ts"
import {
  matchesPeriod,
  matchesStatus,
  matchesTransactionSearch,
  merchantOptions,
  pageCount,
  paginate,
  periodStart,
  statusLabel,
} from "./transactions.ts"

const base: TransactionRow = {
  id: "t1",
  reference: "TX-ABC123",
  amount: 2500,
  status: "success",
  reason: null,
  payerUid: "u1",
  payerName: "Kofi Mensah",
  merchantUid: "m1",
  merchantName: "Chez Mama Afi",
  merchantCode: "2W-WW001",
  createdAt: Date.UTC(2026, 11, 22, 19, 12),
}

describe("statusLabel", () => {
  it("réussi ou refusé avec sa raison", () => {
    expect(statusLabel(base)).toBe("Réussi")
    expect(statusLabel({ status: "refused", reason: "wrong_pin" })).toBe("Refusé · PIN incorrect")
    expect(statusLabel({ status: "refused", reason: null })).toBe("Refusé")
  })
})

describe("filtres", () => {
  const now = Date.UTC(2026, 11, 22, 20, 0)
  it("filtre par statut", () => {
    expect(matchesStatus(base, "all")).toBe(true)
    expect(matchesStatus(base, "refused")).toBe(false)
  })
  it("filtre par période (jour UTC)", () => {
    expect(periodStart("all", now)).toBeNull()
    expect(matchesPeriod(base, "today", now)).toBe(true)
    expect(matchesPeriod({ ...base, createdAt: now - 2 * 86_400_000 }, "today", now)).toBe(false)
    expect(matchesPeriod({ ...base, createdAt: now - 2 * 86_400_000 }, "7d", now)).toBe(true)
    expect(matchesPeriod({ ...base, createdAt: now - 40 * 86_400_000 }, "30d", now)).toBe(false)
  })
  it("cherche client, marchand, code et référence sans accents", () => {
    expect(matchesTransactionSearch(base, "kofi")).toBe(true)
    expect(matchesTransactionSearch(base, "MAMA")).toBe(true)
    expect(matchesTransactionSearch(base, "tx-abc")).toBe(true)
    expect(matchesTransactionSearch(base, "ww001")).toBe(true)
    expect(matchesTransactionSearch(base, "zzz")).toBe(false)
  })
})

describe("pagination", () => {
  it("découpe par pages de 10", () => {
    const rows = Array.from({ length: 25 }, (_, i) => i)
    expect(pageCount(25)).toBe(3)
    expect(pageCount(0)).toBe(1)
    expect(paginate(rows, 3)).toEqual([20, 21, 22, 23, 24])
  })
})

describe("merchantOptions", () => {
  it("liste les marchands une seule fois, triés", () => {
    const rows = [
      base,
      { ...base, id: "t2" },
      { ...base, id: "t3", merchantUid: "m0", merchantName: "Boutique Ama" },
    ]
    expect(merchantOptions(rows).map((o) => o.name)).toEqual(["Boutique Ama", "Chez Mama Afi"])
  })
})

describe("toCsv", () => {
  it("échappe les guillemets et neutralise les formules", () => {
    const csv = toCsv(
      ["Nom", "Montant"],
      [
        ['=HYPERLINK("x")', 1500],
        ["Ama; Agbeko", 2],
      ],
    )
    expect(csv).toBe('Nom;Montant\r\n"\'=HYPERLINK(""x"")";1500\r\n"Ama; Agbeko";2')
  })
})
