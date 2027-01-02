import { createQuery } from "@tanstack/svelte-query"
import { listTransactionsService } from "#services/admin/transactions/list_transactions_service.ts"

export const transactionsQueryKey = ["transactions"] as const

export function useTransactionsQuery() {
  return createQuery(() => ({
    queryKey: transactionsQueryKey,
    queryFn: listTransactionsService,
  }))
}
