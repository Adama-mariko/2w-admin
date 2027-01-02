import { createQuery } from "@tanstack/svelte-query"
import { adminStatsService } from "#services/admin/stats/admin_stats_service.ts"

export const adminStatsQueryKey = ["admin-stats"] as const

export function useAdminStatsQuery() {
  return createQuery(() => ({ queryKey: adminStatsQueryKey, queryFn: adminStatsService }))
}
