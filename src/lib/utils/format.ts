const NBSP = "\u00A0"

/** 186500 → « 186 500 F » (espaces insécables, comme dans l’app). */
export function formatFcfa(amount: number, unit = "F"): string {
  const digits = Math.abs(Math.trunc(amount)).toString()
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)
  return `${amount < 0 ? "-" : ""}${grouped}${NBSP}${unit}`
}

/** « Kofi Mensah » → « KM » ; une seule lettre pour un seul mot ; « 2W » si vide. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return "2W"
  const first = words[0][0]
  const last = words.length > 1 ? words[words.length - 1][0] : ""
  return `${first}${last}`.toUpperCase()
}

const pad = (value: number) => value.toString().padStart(2, "0")

/** « 22/12 · 19:12 » (heure de Lomé = UTC). */
export function formatShortDateTime(millis: number): string {
  const d = new Date(millis)
  return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)} · ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
}

/** « 22/12/2026 19:12 » pour les exports. */
export function formatFullDateTime(millis: number): string {
  const d = new Date(millis)
  return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
}
