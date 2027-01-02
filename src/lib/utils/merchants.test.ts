import { describe, expect, it } from "vitest"
import type { MerchantRow } from "#lib/types/merchant.ts"
import {
  countPending,
  isValidRejectReason,
  matchesMerchantFilter,
  matchesMerchantSearch,
} from "./merchants.ts"

const base: MerchantRow = {
  id: "m1",
  shopName: "Boutique Akossiwa",
  location: "Bè Kpota, Lomé",
  status: "pending",
  merchantCode: null,
  rejectionReason: null,
  idFrontPath: "",
  idBackPath: "",
  photoPath: "",
  createdAt: 0,
  ownerName: "Akossiwa Mensah",
  ownerPhone: "+22890552108",
  ownerCode: "2W-US009",
  ownerCreatedAt: 0,
  paymentsCount: 0,
  paymentsTotal: 0,
}

describe("matchesMerchantFilter", () => {
  it("« Tous » laisse tout passer, les autres filtrent par statut", () => {
    expect(matchesMerchantFilter(base, "all")).toBe(true)
    expect(matchesMerchantFilter(base, "pending")).toBe(true)
    expect(matchesMerchantFilter(base, "validated")).toBe(false)
  })
})

describe("matchesMerchantSearch", () => {
  it("cherche sans tenir compte des accents ni de la casse", () => {
    expect(matchesMerchantSearch(base, "AKOSSIWA")).toBe(true)
    expect(matchesMerchantSearch(base, "be kpota")).toBe(true)
    expect(matchesMerchantSearch(base, "mensah")).toBe(true)
  })
  it("cherche l'ID marchand quand il existe", () => {
    expect(matchesMerchantSearch({ ...base, merchantCode: "2W-WW003" }, "ww003")).toBe(true)
    expect(matchesMerchantSearch(base, "ww003")).toBe(false)
  })
  it("recherche vide : tout passe", () => {
    expect(matchesMerchantSearch(base, "  ")).toBe(true)
  })
})

describe("isValidRejectReason", () => {
  it("exige entre 5 et 300 caractères utiles", () => {
    expect(isValidRejectReason("   ab  ")).toBe(false)
    expect(isValidRejectReason("CNI floue")).toBe(true)
    expect(isValidRejectReason("a".repeat(301))).toBe(false)
  })
})

describe("countPending", () => {
  it("compte les demandes en attente", () => {
    expect(countPending([base, { ...base, status: "validated" }, base])).toBe(2)
  })
})
