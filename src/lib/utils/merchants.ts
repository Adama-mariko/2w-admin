import type { MerchantFilter, MerchantRow, MerchantStatus } from "#lib/types/merchant.ts"

export const merchantStatusLabels: Record<MerchantStatus, string> = {
  pending: "En attente",
  validated: "Validé",
  rejected: "Refusé",
  suspended: "Suspendu",
}

/** Motifs rapides proposés à l'admin pour un refus (il peut les modifier). */
export const quickRejectReasons = [
  {
    label: "CNI illisible",
    text: "La photo de la CNI est illisible. Merci de renvoyer une photo nette.",
  },
  { label: "Photo manquante", text: "La photo du marchand est manquante. Merci de la renvoyer." },
  {
    label: "Infos incomplètes",
    text: "Les informations de la demande sont incomplètes. Merci de la refaire.",
  },
]

export const REJECT_REASON_MIN = 5
export const REJECT_REASON_MAX = 300

export function matchesMerchantFilter(merchant: MerchantRow, filter: MerchantFilter): boolean {
  return filter === "all" || merchant.status === filter
}

const plain = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()

/** Cherche dans la boutique, le lieu, le responsable et l'ID marchand. */
export function matchesMerchantSearch(merchant: MerchantRow, query: string): boolean {
  const text = plain(query.trim())
  if (!text) return true
  return [
    merchant.shopName,
    merchant.location,
    merchant.ownerName,
    merchant.merchantCode ?? "",
  ].some((field) => plain(field).includes(text))
}

export function isValidRejectReason(reason: string): boolean {
  const length = reason.trim().length
  return length >= REJECT_REASON_MIN && length <= REJECT_REASON_MAX
}

export function countPending(merchants: MerchantRow[]): number {
  return merchants.filter((merchant) => merchant.status === "pending").length
}

export const merchantTones: Record<MerchantStatus, "ok" | "warn" | "bad" | "neutral"> = {
  pending: "warn",
  validated: "ok",
  rejected: "bad",
  suspended: "neutral",
}
