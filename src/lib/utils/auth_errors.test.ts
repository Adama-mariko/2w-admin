import { describe, expect, it } from "vitest"
import { authErrorMessage, errorCode } from "./auth_errors"

describe("authErrorMessage", () => {
  it("ne distingue pas e-mail inconnu et mauvais mot de passe", () => {
    const wrong = authErrorMessage("auth/wrong-password")
    expect(authErrorMessage("auth/invalid-credential")).toBe(wrong)
    expect(authErrorMessage("auth/user-not-found")).toBe(wrong)
  })

  it("donne un message clair pour les autres cas connus", () => {
    expect(authErrorMessage("auth/too-many-requests")).toContain("Trop de tentatives")
    expect(authErrorMessage("auth/network-request-failed")).toContain("connexion")
  })

  it("retombe sur un message générique", () => {
    expect(authErrorMessage("auth/autre")).toBe("Une erreur est survenue. Réessayez.")
    expect(authErrorMessage(undefined)).toBe("Une erreur est survenue. Réessayez.")
  })
})

describe("errorCode", () => {
  it("lit le code d’une erreur Firebase", () => {
    expect(errorCode({ code: "auth/invalid-email" })).toBe("auth/invalid-email")
  })

  it("rend undefined pour tout le reste", () => {
    expect(errorCode(new Error("x"))).toBeUndefined()
    expect(errorCode(null)).toBeUndefined()
    expect(errorCode("texte")).toBeUndefined()
  })
})
