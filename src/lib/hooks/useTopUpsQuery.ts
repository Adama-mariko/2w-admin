import { createQuery } from "@tanstack/svelte-query"
import { listTopUpsService } from "#services/admin/topups/list_topups_service.ts"

export const topUpsQueryKey = ["topups"] as const

export function useTopUpsQuery() {
  return createQuery(() => ({ queryKey: topUpsQueryKey, queryFn: listTopUpsService }))
}
