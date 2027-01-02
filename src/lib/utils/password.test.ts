import { describe, expect, it } from "vitest"
import { passwordFormError } from "./password.ts"

const valid = { current: "Ancien1234", next: "Nouveau2027", confirm: "Nouveau2027" }

describe("passwordFormError", () => {
  it("accepte un formulaire valide", () => {
    expect(passwordFormError(valid)).toBeNull()
  })
  it("exige le mot de passe actuel", () => {
    expect(passwordFormError({ ...valid, current: "" })).toMatch(/actuel/)
  })
  it("refuse moins de 8 caractères ou sans chiffre", () => {
    expect(passwordFormError({ ...valid, next: "Ab1", confirm: "Ab1" })).toMatch(/8 caractères/)
    expect(passwordFormError({ ...valid, next: "Nouveaumdp", confirm: "Nouveaumdp" })).toMatch(
      /chiffre/,
    )
  })
  it("refuse le même mot de passe", () => {
    expect(passwordFormError({ ...valid, next: valid.current, confirm: valid.current })).toMatch(
      /différent/,
    )
  })
  it("refuse une confirmation différente", () => {
    expect(passwordFormError({ ...valid, confirm: "Autre12345" })).toMatch(/confirmation/)
  })
})
