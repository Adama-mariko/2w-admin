import { describe, expect, it } from "vitest"
import type { UserRow } from "#lib/types/user"
import { formatPhone, matchesFilter, matchesSearch, newIdempotencyKey, statusOf } from "./users"

const base: UserRow = {
  uid: "u1",
  name: "Kofi Mensah",
  phone: "+22890123456",
  userCode: "2W-US001",
  balance: 17500,
  blocked: false,
  status: "active",
  shopName: null,
  createdAt: 0,
}

describe("statusOf", () => {
  it("bloqué passe avant tout", () => {
    expect(statusOf({ blocked: true, balance: 0 })).toBe("blocked")
    expect(statusOf({ blocked: true, balance: 500 })).toBe("blocked")
  })
  it("solde 0 : non rechargé", () => {
    expect(statusOf({ blocked: false, balance: 0 })).toBe("not_funded")
  })
  it("sinon actif", () => {
    expect(statusOf({ blocked: false, balance: 1 })).toBe("active")
  })
})

describe("matchesFilter", () => {
  it("filtre par statut", () => {
    expect(matchesFilter(base, "all")).toBe(true)
    expect(matchesFilter(base, "active")).toBe(true)
    expect(matchesFilter(base, "blocked")).toBe(false)
    expect(matchesFilter({ ...base, status: "not_funded" }, "not_funded")).toBe(true)
  })
})

describe("matchesSearch", () => {
  it("cherche par nom sans tenir compte des accents ni de la casse", () => {
    expect(matchesSearch(base, "KOFI")).toBe(true)
    expect(matchesSearch({ ...base, name: "Éloïse" }, "eloise")).toBe(true)
  })
  it("cherche par numéro avec ou sans espaces", () => {
    expect(matchesSearch(base, "90 12")).toBe(true)
    expect(matchesSearch(base, "+228 90 12 34 56")).toBe(true)
    expect(matchesSearch(base, "99")).toBe(false)
  })
  it("cherche par ID 2W et par boutique", () => {
    expect(matchesSearch(base, "us001")).toBe(true)
    expect(matchesSearch({ ...base, shopName: "Boutique Ama" }, "ama")).toBe(true)
  })
  it("recherche vide : tout passe", () => {
    expect(matchesSearch(base, "  ")).toBe(true)
  })
})

describe("formatPhone / clé", () => {
  it("formate un numéro togolais", () => {
    expect(formatPhone("+22890123456")).toBe("+228 90 12 34 56")
    expect(formatPhone("123")).toBe("123")
  })
  it("la clé respecte le format attendu par l’API", () => {
    expect(newIdempotencyKey()).toMatch(/^[A-Za-z0-9_-]{16,64}$/)
  })
})
