<script lang="ts">
  import { Search } from "@lucide/svelte"
  import DataTable, { type Column } from "#lib/components/data/DataTable.svelte"
  import Avatar from "#lib/components/entities/Avatar.svelte"
  import StatusBadge from "#lib/components/entities/StatusBadge.svelte"
  import PageHeader from "#lib/components/layout/PageHeader.svelte"
  import { useMerchantsQuery } from "#lib/hooks/useMerchantsQuery.ts"
  import type { MerchantFilter, MerchantRow } from "#lib/types/merchant.ts"
  import { formatFcfa } from "#lib/utils/format.ts"
  import {
    countPending,
    matchesMerchantFilter,
    matchesMerchantSearch,
    merchantStatusLabels,
    merchantTones,
  } from "#lib/utils/merchants.ts"

  const query = useMerchantsQuery()

  const tabs: { id: MerchantFilter; label: string }[] = [
    { id: "pending", label: "En attente" },
    { id: "validated", label: "Validés" },
    { id: "rejected", label: "Refusés" },
    { id: "all", label: "Tous" },
  ]

  const COLUMNS: Column[] = [
    { key: "merchant", label: "Marchand (ID après validation)" },
    { key: "owner", label: "Responsable" },
    { key: "status", label: "Statut" },
    { key: "payments", label: "Paiements reçus", align: "right" },
    { key: "action", label: "Action", align: "right" },
  ]

  let filter = $state<MerchantFilter>("pending")
  let search = $state("")

  const merchants = $derived(query.data ?? [])
  const pending = $derived(countPending(merchants))
  const visible = $derived(
    merchants.filter(
      (merchant) =>
        matchesMerchantFilter(merchant, filter) && matchesMerchantSearch(merchant, search),
    ),
  )

  const subtitleOf = (merchant: MerchantRow) =>
    [merchant.merchantCode, merchant.location].filter(Boolean).join(" · ")
</script>

<svelte:head><title>Marchands · 2W Admin</title></svelte:head>

<PageHeader title="Marchands" subtitle="Un marchand ne reçoit aucun paiement avant validation" />

<div class="flex flex-col gap-4 p-8">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="flex gap-2" role="tablist" aria-label="Filtrer les marchands">
      {#each tabs as tab (tab.id)}
        <button
          type="button"
          role="tab"
          aria-selected={filter === tab.id}
          class="inline-flex items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors {filter ===
          tab.id
            ? 'border-ink bg-ink text-white'
            : 'border-base-300 bg-white hover:border-ink'}"
          onclick={() => (filter = tab.id)}
        >
          {tab.label}
          {#if tab.id === "pending" && pending > 0}
            <span class="rounded-full bg-primary px-1.5 text-[10px] font-bold text-white">
              {pending}
            </span>
          {/if}
        </button>
      {/each}
    </div>
    <label
      class="flex w-72 items-center gap-2 rounded-lg border border-base-300 bg-white px-3 py-2 text-xs"
    >
      <Search size={14} class="text-muted" aria-hidden="true" />
      <input
        type="search"
        class="w-full bg-transparent outline-none placeholder:text-muted"
        placeholder="Rechercher une boutique…"
        aria-label="Rechercher un marchand"
        bind:value={search}
      />
    </label>
  </div>

  <DataTable
    rows={visible}
    columns={COLUMNS}
    loading={query.isPending}
    error={query.isError ? "Impossible de charger les marchands." : null}
    onretry={() => query.refetch()}
    empty={{
      title:
        merchants.length === 0
          ? "Aucune demande marchand pour le moment."
          : filter === "pending" && search.trim() === ""
            ? "Aucune demande en attente."
            : "Aucun marchand ne correspond à votre recherche.",
    }}
  >
    {#snippet cell({ row: merchant, column })}
      {#if column.key === "merchant"}
        <div class="flex items-center gap-3">
          <Avatar name={merchant.shopName} size="sm" />
          <div class="min-w-0">
            <p class="truncate text-sm font-bold">{merchant.shopName}</p>
            <p class="truncate text-[11px] text-muted">{subtitleOf(merchant)}</p>
          </div>
        </div>
      {:else if column.key === "owner"}
        <span class="text-xs">{merchant.ownerName || "—"}</span>
      {:else if column.key === "status"}
        <StatusBadge
          label={merchantStatusLabels[merchant.status]}
          tone={merchantTones[merchant.status]}
        />
      {:else if column.key === "payments"}
        <span class="tabular text-xs font-semibold">
          {#if merchant.paymentsCount > 0}
            {merchant.paymentsCount} · {formatFcfa(merchant.paymentsTotal)}
          {:else}
            —
          {/if}
        </span>
      {:else if column.key === "action"}
        <a
          href="/merchants/{merchant.id}"
          class="inline-block rounded-lg px-3 py-1.5 text-xs font-bold {merchant.status ===
          'pending'
            ? 'bg-primary text-white hover:brightness-95'
            : 'border border-base-300 bg-white hover:border-primary'}"
        >
          {merchant.status === "pending" ? "Examiner" : "Voir"}
        </a>
      {/if}
    {/snippet}
  </DataTable>

  <p class="rounded-xl border border-peach-border bg-peach px-4 py-2.5 text-xs text-[#9a4a00]">
    « Examiner » ouvre la fiche du marchand : la validation ou le refus se fait uniquement là, après
    avoir vu les pièces.
  </p>
</div>
