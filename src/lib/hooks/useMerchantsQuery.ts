import { createQuery } from "@tanstack/svelte-query"
import { listMerchantsService } from "#services/admin/merchants/list_merchants_service.ts"

export const merchantsQueryKey = ["merchants"] as const

export function useMerchantsQuery() {
  return createQuery(() => ({ queryKey: merchantsQueryKey, queryFn: listMerchantsService }))
}
