<script lang="ts">
  import { Hash, Plus, Search, Users as UsersIcon } from "@lucide/svelte"
  import DataTable, { type Column } from "#lib/components/data/DataTable.svelte"
  import Pagination from "#lib/components/data/Pagination.svelte"
  import StatCard from "#lib/components/data/StatCard.svelte"
  import Avatar from "#lib/components/entities/Avatar.svelte"
  import PageHeader from "#lib/components/layout/PageHeader.svelte"
  import UserPickerModal from "#lib/components/topups/UserPickerModal.svelte"
  import TopUpModal from "#lib/components/users/TopUpModal.svelte"
  import { useTopUpsQuery } from "#lib/hooks/useTopUpsQuery.ts"
  import { useUsersQuery } from "#lib/hooks/useUsersQuery.ts"
  import { session } from "#lib/stores/auth.svelte"
  import { formatFcfa, formatShortDateTime } from "#lib/utils/format.ts"
  import {
    TOPUP_REASON,
    adminCount,
    matchesUserQuery,
    monthKey,
    monthOptions,
    totalCredited,
    usersToTopUp,
  } from "#lib/utils/topups.ts"
  import { PAGE_SIZE, pageCount, paginate } from "#lib/utils/transactions.ts"

  const topups = useTopUpsQuery()
  const users = useUsersQuery()

  const COLUMNS: Column[] = [
    { key: "user", label: "Testeur" },
    { key: "amount", label: "Montant", align: "right" },
    { key: "reason", label: "Motif" },
    { key: "by", label: "Fait par" },
    { key: "date", label: "Date", align: "right" },
  ]

  let search = $state("")
  let month = $state("")
  let pageNo = $state(1)
  let picking = $state(false)
  let topUpUid = $state<string | null>(null)

  const userList = $derived(users.data ?? [])
  const byUid = $derived(new Map(userList.map((user) => [user.uid, user])))
  const rows = $derived(topups.data ?? [])
  const months = $derived(monthOptions(rows))

  const filtered = $derived(
    rows.filter((row) => {
      if (month && monthKey(row.createdAt) !== month) return false
      const user = byUid.get(row.recipientUid)
      return !search.trim() || (user !== undefined && matchesUserQuery(user, search))
    }),
  )
  const pages = $derived(pageCount(filtered.length))
  const current = $derived(Math.min(pageNo, pages))
  const visible = $derived(paginate(filtered, current))
  const toTopUp = $derived(usersToTopUp(userList).length)
  const topUpUser = $derived(topUpUid ? byUid.get(topUpUid) : undefined)

  // Un changement de filtre ramène à la première page.
  $effect(() => {
    void [search, month]
    pageNo = 1
  })

  /** Le nom n'est connu que pour l'admin connecté ; les autres s'affichent « Administrateur ». */
  const adminName = (adminUid: string) =>
    adminUid === session.profile?.uid ? session.profile.name : "Administrateur"

  const dash = "—"
</script>

<PageHeader title="Recharges" subtitle="Historique de tous les crédits faits par l’admin" />

<div class="flex flex-col gap-5 p-8">
  <div class="grid gap-4 sm:grid-cols-3">
    <StatCard
      icon={Plus}
      title="Total crédité"
      value={topups.data ? formatFcfa(totalCredited(rows)) : dash}
      hint="depuis le début des tests"
    />
    <StatCard
      icon={Hash}
      title="Recharges faites"
      value={topups.data ? String(rows.length) : dash}
      hint={topups.data ? `par ${adminCount(rows)} admin${adminCount(rows) > 1 ? "s" : ""}` : ""}
    />
    <StatCard
      icon={UsersIcon}
      title="Testeurs à recharger"
      value={users.data ? String(toTopUp) : dash}
      hint="solde à 0 F"
    />
  </div>

  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="flex flex-wrap items-center gap-2">
      <label
        class="flex w-64 items-center gap-2 rounded-lg border border-base-300 bg-white px-3 py-2 text-xs"
      >
        <Search size={14} class="text-muted" aria-hidden="true" />
        <input
          type="search"
          class="w-full bg-transparent outline-none placeholder:text-muted"
          placeholder="Rechercher un testeur…"
          aria-label="Rechercher un testeur"
          bind:value={search}
        />
      </label>
      <select
        class="rounded-lg border border-base-300 bg-white px-3 py-2 text-xs font-semibold"
        aria-label="Mois"
        bind:value={month}
      >
        <option value="">Tous les mois</option>
        {#each months as option (option.key)}
          <option value={option.key}>{option.label}</option>
        {/each}
      </select>
    </div>
    <button
      type="button"
      class="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white hover:brightness-95 disabled:opacity-50"
      disabled={users.isPending}
      onclick={() => (picking = true)}
    >
      <Plus size={14} aria-hidden="true" />Nouvelle recharge
    </button>
  </div>

  <div>
    <DataTable
      rows={visible}
      columns={COLUMNS}
      loading={topups.isPending}
      error={topups.isError ? "Impossible de charger les recharges." : null}
      onretry={() => topups.refetch()}
      empty={{
        title:
          rows.length === 0
            ? "Aucune recharge pour le moment."
            : "Aucune recharge ne correspond à ces filtres.",
      }}
    >
      {#snippet cell({ row, column })}
        {#if column.key === "user"}
          <div class="flex items-center gap-3">
            <Avatar name={byUid.get(row.recipientUid)?.name ?? ""} size="sm" />
            <div class="min-w-0">
              <p class="truncate text-sm font-bold">
                {byUid.get(row.recipientUid)?.name ?? "Testeur supprimé"}
              </p>
              <p class="truncate text-[11px] text-muted">
                {byUid.get(row.recipientUid)?.userCode ?? dash}
              </p>
            </div>
          </div>
        {:else if column.key === "amount"}
          <span class="tabular text-sm font-bold text-success">+ {formatFcfa(row.amount)}</span>
        {:else if column.key === "reason"}
          <span class="text-xs">{TOPUP_REASON}</span>
        {:else if column.key === "by"}
          <span class="text-xs">{adminName(row.adminUid)}</span>
        {:else if column.key === "date"}
          <span class="font-mono text-[11px] text-ink/70">
            {formatShortDateTime(row.createdAt)}
          </span>
        {/if}
      {/snippet}
    </DataTable>

    {#if !topups.isPending && !topups.isError && filtered.length > 0}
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

{#if picking}
  <UserPickerModal
    users={userList}
    onclose={() => (picking = false)}
    onpick={(user) => {
      picking = false
      topUpUid = user.uid
    }}
  />
{/if}
{#if topUpUser}
  <TopUpModal user={topUpUser} onclose={() => (topUpUid = null)} />
{/if}
