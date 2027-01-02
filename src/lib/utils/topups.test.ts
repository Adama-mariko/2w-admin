import { describe, expect, it } from "vitest"
import type { TopUpRow } from "#lib/types/topup.ts"
import type { UserRow } from "#lib/types/user.ts"
import {
  adminCount,
  matchesUserQuery,
  monthKey,
  monthLabel,
  monthOptions,
  totalCredited,
  usersToTopUp,
} from "./topups.ts"

const row = (over: Partial<TopUpRow>): TopUpRow => ({
  id: "t",
  reference: "TX-1",
  amount: 50_000,
  recipientUid: "u1",
  adminUid: "a1",
  createdAt: Date.UTC(2026, 11, 12, 10, 5),
  ...over,
})

const user = (over: Partial<UserRow>): UserRow => ({
  uid: "u1",
  name: "Sena Djossou",
  phone: "+22890881267",
  userCode: "2W-US010",
  balance: 0,
  blocked: false,
  status: "not_funded",
  shopName: null,
  createdAt: 0,
  ...over,
})

describe("mois", () => {
  it("clé et libellé", () => {
    expect(monthKey(Date.UTC(2026, 11, 31, 23, 59))).toBe("2026-12")
    expect(monthKey(Date.UTC(2027, 0, 1))).toBe("2027-01")
    expect(monthLabel("2026-12")).toBe("Décembre 2026")
  })
  it("liste les mois présents, le plus récent d'abord", () => {
    const rows = [
      row({ createdAt: Date.UTC(2026, 10, 3) }),
      row({ createdAt: Date.UTC(2026, 11, 3) }),
      row({ createdAt: Date.UTC(2026, 11, 20) }),
    ]
    expect(monthOptions(rows).map((o) => o.label)).toEqual(["Décembre 2026", "Novembre 2026"])
  })
})

describe("totaux", () => {
  it("total crédité et nombre d'admins distincts", () => {
    const rows = [row({}), row({ amount: 25_000 }), row({ adminUid: "a2" }), row({ adminUid: "" })]
    expect(totalCredited(rows)).toBe(175_000)
    expect(adminCount(rows)).toBe(2)
  })
  it("testeurs à recharger : solde à 0, pas les bloqués", () => {
    const users = [
      user({}),
      user({ uid: "u2", status: "blocked" }),
      user({ uid: "u3", status: "active", balance: 5 }),
    ]
    expect(usersToTopUp(users).map((u) => u.uid)).toEqual(["u1"])
  })
})

describe("matchesUserQuery", () => {
  it("nom, ID 2W ou numéro", () => {
    expect(matchesUserQuery(user({}), "SENA")).toBe(true)
    expect(matchesUserQuery(user({}), "us010")).toBe(true)
    expect(matchesUserQuery(user({}), "90 88")).toBe(true)
    expect(matchesUserQuery(user({}), "zzz")).toBe(false)
    expect(matchesUserQuery(user({}), " ")).toBe(true)
  })
})
