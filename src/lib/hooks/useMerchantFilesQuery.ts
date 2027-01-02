import { createQuery } from "@tanstack/svelte-query"
import type { MerchantRow } from "#lib/types/merchant.ts"
import { getMerchantFilesService } from "#services/admin/merchants/get_merchant_files_service.ts"

export function useMerchantFilesQuery(merchant: () => MerchantRow | undefined) {
  return createQuery(() => {
    const current = merchant()
    return {
      queryKey: ["merchant-files", current?.id],
      queryFn: () => getMerchantFilesService(current!),
      enabled: current !== undefined,
      // Les liens Firebase Storage restent valables longtemps : inutile de les recharger.
      staleTime: 10 * 60_000,
    }
  })
}
