import { describe, expect, it } from "vitest"
import { decideRoute } from "./route_guard"

describe("decideRoute", () => {
  it("attend la fin de la lecture de la session", () => {
    expect(decideRoute("loading", "/users")).toBeNull()
    expect(decideRoute("loading", "/login")).toBeNull()
  })

  it("renvoie tout visiteur non connecté vers /login", () => {
    expect(decideRoute("signedOut", "/users")).toBe("/login")
    expect(decideRoute("signedOut", "/")).toBe("/login")
    expect(decideRoute("signedOut", "/login")).toBeNull()
  })

  it("envoie l’admin connecté au tableau de bord depuis /login et /", () => {
    expect(decideRoute("admin", "/login")).toBe("/dashboard")
    expect(decideRoute("admin", "/")).toBe("/dashboard")
  })

  it("laisse l’admin sur les autres pages", () => {
    expect(decideRoute("admin", "/users")).toBeNull()
    expect(decideRoute("admin", "/merchants/abc")).toBeNull()
  })
})
