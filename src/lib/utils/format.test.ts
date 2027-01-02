import { describe, expect, it } from "vitest"
import { formatFcfa, initialsOf } from "./format"

const nbsp = "\u00A0"

describe("formatFcfa", () => {
  it("groupe les milliers avec des espaces insécables", () => {
    expect(formatFcfa(186500)).toBe(`186${nbsp}500${nbsp}F`)
    expect(formatFcfa(0)).toBe(`0${nbsp}F`)
    expect(formatFcfa(1500)).toBe(`1${nbsp}500${nbsp}F`)
  })

  it("accepte une autre unité et les montants négatifs", () => {
    expect(formatFcfa(50000, "FCFA")).toBe(`50${nbsp}000${nbsp}FCFA`)
    expect(formatFcfa(-2500)).toBe(`-2${nbsp}500${nbsp}F`)
  })
})

describe("initialsOf", () => {
  it("prend la première lettre du premier et du dernier mot", () => {
    expect(initialsOf("Kofi Mensah")).toBe("KM")
    expect(initialsOf("  ama   agbeko  ")).toBe("AA")
    expect(initialsOf("Jean Paul Dossou")).toBe("JD")
  })

  it("gère un seul mot et un nom vide", () => {
    expect(initialsOf("Charles")).toBe("C")
    expect(initialsOf("")).toBe("2W")
  })
})
