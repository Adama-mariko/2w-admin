import type { UserFilter, UserRow, UserStatus } from "#lib/types/user"

/** Bloqué par l’admin > jamais rechargé (solde 0) > actif. */
export function statusOf(user: { blocked: boolean; balance: number }): UserStatus {
  if (user.blocked) return "blocked"
  if (user.balance <= 0) return "not_funded"
  return "active"
}

export const statusLabels: Record<UserStatus, string> = {
  active: "Actif",
  blocked: "Bloqué",
  not_funded: "Non rechargé",
}

export function matchesFilter(user: UserRow, filter: UserFilter): boolean {
  switch (filter) {
    case "all":
      return true
    case "active":
      return user.status === "active"
    case "not_funded":
      return user.status === "not_funded"
    case "blocked":
      return user.status === "blocked"
  }
}

const digitsOnly = (value: string) => value.replace(/\D/g, "")
const plain = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()

/** Cherche dans le nom, le numéro (avec ou sans espaces), l’ID 2W et la boutique. */
export function matchesSearch(user: UserRow, query: string): boolean {
  const q = query.trim()
  if (!q) return true
  const text = plain(q)
  if (plain(user.name).includes(text)) return true
  if (plain(user.userCode).includes(text)) return true
  if (user.shopName && plain(user.shopName).includes(text)) return true
  const digits = digitsOnly(q)
  return digits.length > 0 && digitsOnly(user.phone).includes(digits)
}

/** « +22890123456 » → « +228 90 12 34 56 » pour l’affichage. */
export function formatPhone(phone: string): string {
  const m = /^\+228(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(phone)
  return m ? `+228 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : phone
}

/** Clé d’idempotence (16 à 64 caractères) : un double clic ne crédite qu’une fois. */
export function newIdempotencyKey(): string {
  return crypto.randomUUID().replace(/-/g, "")
}
