import { createQuery } from "@tanstack/svelte-query"
import { getLimitsService } from "#services/admin/limits/get_limits_service.ts"

export const limitsQueryKey = ["limits"] as const

export function useLimitsQuery() {
  return createQuery(() => ({
    queryKey: limitsQueryKey,
    queryFn: getLimitsService,
    // Valeurs fixées pour la V1 : inutile de les relire à chaque visite.
    staleTime: 5 * 60_000,
  }))
}
