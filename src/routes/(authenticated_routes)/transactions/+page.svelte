<script lang="ts">
  import { page } from "$app/state"
  import { Download, Search, X } from "@lucide/svelte"
  import DataTable, { type Column } from "#lib/components/data/DataTable.svelte"
  import Pagination from "#lib/components/data/Pagination.svelte"
  import Avatar from "#lib/components/entities/Avatar.svelte"
  import StatusBadge from "#lib/components/entities/StatusBadge.svelte"
  import PageHeader from "#lib/components/layout/PageHeader.svelte"
  import { useTransactionsQuery } from "#lib/hooks/useTransactionsQuery.ts"
  import type { PeriodFilter, TransactionFilter } from "#lib/types/transaction.ts"
  import { downloadCsv, toCsv } from "#lib/utils/csv.ts"
  import { formatFcfa, formatFullDateTime, formatShortDateTime } from "#lib/utils/format.ts"
  import {
    PAGE_SIZE,
    matchesPeriod,
    matchesStatus,
    matchesTransactionSearch,
    merchantOptions,
    pageCount,
    paginate,
    periodLabels,
    statusLabel,
  } from "#lib/utils/transactions.ts"

  const query = useTransactionsQuery()

  const COLUMNS: Column[] = [
    { key: "parties", label: "Client → Marchand" },
    { key: "reference", label: "Référence" },
    { key: "amount", label: "Montant", align: "right" },
    { key: "status", label: "Statut" },
    { key: "date", label: "Date", align: "right" },
  ]

  let status = $state<TransactionFilter>("all")
  let search = $state("")
  let period = $state<PeriodFilter>("all")
  let merchant = $state("")
  let pageNo = $state(1)

  // Filtre venant du menu « … » des utilisateurs : /transactions?user=<uid>.
  const userFilter = $derived(page.url.searchParams.get("user"))

  const rows = $derived(query.data ?? [])
  const merchants = $derived(merchantOptions(rows))
  const now = Date.now()

  // Tout sauf le statut : sert aussi à compter les onglets.
  const scoped = $derived(
    rows.filter(
      (row) =>
        (!userFilter || row.payerUid === userFilter) &&
        (!merchant || row.merchantUid === merchant) &&
        matchesPeriod(row, period, now) &&
        matchesTransactionSearch(row, search),
    ),
  )
  const filtered = $derived(scoped.filter((row) => matchesStatus(row, status)))
  const successCount = $derived(scoped.filter((row) => row.status === "success").length)
  const refusedCount = $derived(scoped.length - successCount)

  const pages = $derived(pageCount(filtered.length))
  const current = $derived(Math.min(pageNo, pages))
  const visible = $derived(paginate(filtered, current))
  const userLabel = $derived(rows.find((row) => row.payerUid === userFilter)?.payerName ?? "")

  // Un changement de filtre ramène à la première page.
  $effect(() => {
    void [status, search, period, merchant, userFilter]
    pageNo = 1
  })

  const tabs = $derived([
    { id: "all" as const, label: "Toutes", count: scoped.length },
    { id: "success" as const, label: "Réussies", count: successCount },
    { id: "refused" as const, label: "Refusées", count: refusedCount },
  ])

  function exportCsv() {
    const csv = toCsv(
      ["Date", "Référence", "Client", "Marchand", "ID marchand", "Montant (FCFA)", "Statut"],
      filtered.map((row) => [
        formatFullDateTime(row.createdAt),
        row.reference,
        row.payerName,
        row.merchantName,
        row.merchantCode,
        row.amount,
        statusLabel(row),
      ]),
    )
    downloadCsv(`transactions-2w-${new Date().toISOString().slice(0, 10)}.csv`, csv)
  }
</script>

<PageHeader title="Transactions" subtitle="Tous les paiements par QR code" />

<div class="flex flex-col gap-4 p-8">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="flex gap-2" role="tablist" aria-label="Filtrer par statut">
      {#each tabs as tab (tab.id)}
        <button
          type="button"
          role="tab"
          aria-selected={status === tab.id}
          class="inline-flex items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors {status ===
          tab.id
            ? 'border-ink bg-ink text-white'
            : 'border-base-300 bg-white hover:border-ink'}"
          onclick={() => (status = tab.id)}
        >
          {tab.label}
          {#if tab.id === "all"}
            <span class="tabular rounded-full bg-primary px-1.5 text-[10px] font-bold text-white">
              {tab.count}
            </span>
          {:else}
            <span class="tabular">· {tab.count}</span>
          {/if}
        </button>
      {/each}
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <label
        class="flex w-64 items-center gap-2 rounded-lg border border-base-300 bg-white px-3 py-2 text-xs"
      >
        <Search size={14} class="text-muted" aria-hidden="true" />
        <input
          type="search"
          class="w-full bg-transparent outline-none placeholder:text-muted"
          placeholder="Rechercher un nom, une référence…"
          aria-label="Rechercher une transaction"
          bind:value={search}
        />
      </label>
      <select
        class="rounded-lg border border-base-300 bg-white px-3 py-2 text-xs font-semibold"
        aria-label="Période"
        bind:value={period}
      >
        {#each Object.entries(periodLabels) as [value, label] (value)}
          <option {value}>{label}</option>
        {/each}
      </select>
      <select
        class="max-w-44 rounded-lg border border-base-300 bg-white px-3 py-2 text-xs font-semibold"
        aria-label="Marchand"
        bind:value={merchant}
      >
        <option value="">Marchand : tous</option>
        {#each merchants as option (option.uid)}
          <option value={option.uid}>{option.name}</option>
        {/each}
      </select>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-lg border border-base-300 bg-white px-3 py-2 text-xs font-bold hover:border-primary disabled:opacity-40"
        onclick={exportCsv}
        disabled={filtered.length === 0}
      >
        <Download size={14} aria-hidden="true" />Exporter CSV
      </button>
    </div>
  </div>

  {#if userFilter}
    <div class="flex items-center gap-2 text-xs">
      <span class="text-muted">Historique de</span>
      <span
        class="inline-flex items-center gap-1.5 rounded-full bg-peach px-3 py-1 font-semibold text-primary"
      >
        {userLabel || "cet utilisateur"}
        <a href="/transactions" aria-label="Retirer le filtre utilisateur"><X size={12} /></a>
      </span>
    </div>
  {/if}

  <div>
    <DataTable
      rows={visible}
      columns={COLUMNS}
      loading={query.isPending}
      error={query.isError ? "Impossible de charger les transactions." : null}
      onretry={() => query.refetch()}
      empty={{
        title:
          rows.length === 0
            ? "Aucun paiement pour le moment."
            : "Aucune transaction ne correspond à ces filtres.",
      }}
    >
      {#snippet cell({ row, column })}
        {#if column.key === "parties"}
          <div class="flex items-center gap-3">
            <Avatar name={row.payerName} size="sm" />
            <div class="min-w-0">
              <p class="truncate text-sm font-bold">{row.payerName || "—"}</p>
              <p class="truncate text-[11px] text-muted">→ {row.merchantName || "—"}</p>
            </div>
          </div>
        {:else if column.key === "reference"}
          <span class="font-mono text-[11px] text-ink/70">{row.reference}</span>
        {:else if column.key === "amount"}
          <span class="tabular text-sm font-bold">{formatFcfa(row.amount)}</span>
        {:else if column.key === "status"}
          <StatusBadge label={statusLabel(row)} tone={row.status === "success" ? "ok" : "bad"} />
        {:else if column.key === "date"}
          <span class="font-mono text-[11px] text-ink/70">
            {formatShortDateTime(row.createdAt)}
          </span>
        {/if}
      {/snippet}
    </DataTable>

    {#if !query.isPending && !query.isError && filtered.length > 0}
      <Pagination
        page={current}
        {pages}
        total={filtered.length}
        size={PAGE_SIZE}
        onchange={(value) => (pageNo = value)}
      />
    {/if}
  </div>
</div>
