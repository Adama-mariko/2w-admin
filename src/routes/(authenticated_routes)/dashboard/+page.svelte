<script lang="ts">
  import { ArrowLeftRight, Banknote, Store, Users } from "@lucide/svelte"
  import StatCard from "#lib/components/data/StatCard.svelte"
  import Avatar from "#lib/components/entities/Avatar.svelte"
  import StatusBadge from "#lib/components/entities/StatusBadge.svelte"
  import PaymentsChart from "#lib/components/dashboard/PaymentsChart.svelte"
  import PageHeader from "#lib/components/layout/PageHeader.svelte"
  import { useAdminStatsQuery } from "#lib/hooks/useAdminStatsQuery.ts"
  import { useMerchantsQuery } from "#lib/hooks/useMerchantsQuery.ts"
  import { useTransactionsQuery } from "#lib/hooks/useTransactionsQuery.ts"
  import { useUsersQuery } from "#lib/hooks/useUsersQuery.ts"
  import type { DashboardPeriod } from "#lib/types/stats.ts"
  import {
    dashboardPeriods,
    lastSevenDays,
    rangeLabel,
    refusedCount,
    relativeTime,
  } from "#lib/utils/dashboard.ts"
  import { formatFcfa, formatShortDateTime } from "#lib/utils/format.ts"
  import { statusLabel } from "#lib/utils/transactions.ts"

  const stats = useAdminStatsQuery()
  const transactions = useTransactionsQuery()
  const merchants = useMerchantsQuery()
  const users = useUsersQuery()

  let period = $state<DashboardPeriod>("all")
  const now = Date.now()

  const totals = $derived(stats.data?.[period])
  const rows = $derived(transactions.data ?? [])
  const refused = $derived(refusedCount(rows, period, now))
  const bars = $derived(lastSevenDays(rows, now))
  const recent = $derived(rows.slice(0, 3))
  const pending = $derived(
    (merchants.data ?? []).filter((merchant) => merchant.status === "pending"),
  )
  const notFunded = $derived(
    (users.data ?? []).filter((user) => user.status === "not_funded").length,
  )

  const dash = "—"
</script>

<PageHeader title="Tableau de bord" subtitle="Phase de test · argent fictif" />

<div class="flex flex-col gap-5 p-8">
  <div class="flex items-center justify-between">
    <p class="text-xs font-semibold text-muted">Période des indicateurs</p>
    <div class="flex rounded-lg bg-base-200 p-0.5" role="tablist" aria-label="Période">
      {#each dashboardPeriods as item (item.id)}
        <button
          type="button"
          role="tab"
          aria-selected={period === item.id}
          class="rounded-md px-3 py-1 text-xs font-semibold transition-colors {period === item.id
            ? 'bg-white shadow-sm'
            : 'text-muted hover:text-ink'}"
          onclick={() => (period = item.id)}
        >
          {item.label}
        </button>
      {/each}
    </div>
  </div>

  {#if stats.isError}
    <div class="rounded-2xl bg-white p-6 text-center shadow-sm" role="alert">
      <p class="text-sm font-semibold">Impossible de charger les indicateurs.</p>
      <button
        type="button"
        class="btn mt-3 rounded-lg btn-primary btn-sm"
        onclick={() => stats.refetch()}
      >
        Réessayer
      </button>
    </div>
  {/if}

  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <StatCard
      highlight
      icon={ArrowLeftRight}
      title="Nombre de paiements"
      value={totals ? String(totals.count) : dash}
      hint={totals && !transactions.isPending
        ? `réussis · ${refused} refusé${refused > 1 ? "s" : ""}`
        : "réussis"}
    />
    <StatCard
      icon={Banknote}
      title="Montant total payé"
      value={totals ? formatFcfa(totals.total) : dash}
      hint="paiements réussis"
    />
    <StatCard
      icon={Store}
      title="Marchands actifs"
      value={stats.data ? String(stats.data.activeMerchants) : dash}
      hint="validé et ayant reçu au moins un paiement dans les 30 derniers jours"
    />
    <StatCard
      icon={Users}
      title="Utilisateurs"
      value={users.data ? String(users.data.length) : dash}
      hint={users.data ? `dont ${notFunded} pas encore rechargé${notFunded > 1 ? "s" : ""}` : ""}
    />
  </div>

  <div class="grid items-start gap-4 lg:grid-cols-[1fr_22rem]">
    <section class="rounded-2xl border border-base-300 bg-white p-5 shadow-sm">
      <div class="mb-4 flex items-baseline justify-between">
        <h2 class="text-sm font-bold">Paiements réussis par jour</h2>
        <span class="text-[11px] text-muted">{rangeLabel(bars)}</span>
      </div>
      {#if transactions.isPending}
        <div class="grid h-44 place-items-center" role="status" aria-label="Chargement">
          <span class="loading loading-spinner text-primary"></span>
        </div>
      {:else}
        <PaymentsChart {bars} />
      {/if}
    </section>

    <section class="rounded-2xl border border-base-300 bg-white p-5 shadow-sm">
      <div class="mb-4 flex items-baseline justify-between">
        <h2 class="text-sm font-bold">Marchands à valider</h2>
        <a href="/merchants" class="text-xs font-semibold text-primary hover:underline">
          Tout voir
        </a>
      </div>
      {#if pending.length === 0}
        <p class="py-4 text-xs text-muted">
          {merchants.isPending ? "Chargement…" : "Aucune demande en attente."}
        </p>
      {:else}
        <ul class="flex flex-col gap-3">
          {#each pending.slice(0, 3) as merchant (merchant.id)}
            <li class="flex items-center gap-3">
              <Avatar name={merchant.shopName} size="sm" />
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-bold">{merchant.shopName}</p>
                <p class="truncate text-[11px] text-muted">
                  {merchant.ownerName} · {relativeTime(merchant.createdAt, now)}
                </p>
              </div>
              <a
                href="/merchants/{merchant.id}"
                class="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white hover:brightness-95"
              >
                Examiner
              </a>
            </li>
          {/each}
        </ul>
      {/if}
      <p
        class="mt-4 rounded-xl border border-peach-border bg-peach px-3 py-2.5 text-xs text-[#9a4a00]"
      >
        La validation se fait sur la fiche du marchand, après avoir vu ses pièces.
      </p>
    </section>
  </div>

  <section class="rounded-2xl border border-base-300 bg-white p-5 shadow-sm">
    <div class="mb-3 flex items-baseline justify-between">
      <h2 class="text-sm font-bold">Derniers paiements</h2>
      <a href="/transactions" class="text-xs font-semibold text-primary hover:underline">
        Voir toutes les transactions
      </a>
    </div>
    {#if recent.length === 0}
      <p class="py-4 text-xs text-muted">
        {transactions.isPending ? "Chargement…" : "Aucun paiement pour le moment."}
      </p>
    {:else}
      <table class="w-full text-left">
        <thead>
          <tr class="text-[11px] font-semibold tracking-wider text-muted uppercase">
            <th class="py-2">Client → Marchand</th>
            <th class="py-2 text-right">Montant</th>
            <th class="px-4 py-2">Statut</th>
            <th class="py-2 text-right">Date</th>
          </tr>
        </thead>
        <tbody>
          {#each recent as row (row.id)}
            <tr class="border-t border-base-300/70">
              <td class="py-2.5">
                <div class="flex items-center gap-3">
                  <Avatar name={row.payerName} size="sm" />
                  <div class="min-w-0">
                    <p class="truncate text-sm font-bold">{row.payerName || dash}</p>
                    <p class="truncate text-[11px] text-muted">→ {row.merchantName || dash}</p>
                  </div>
                </div>
              </td>
              <td class="tabular py-2.5 text-right text-sm font-bold">{formatFcfa(row.amount)}</td>
              <td class="px-4 py-2.5">
                <StatusBadge
                  label={statusLabel(row)}
                  tone={row.status === "success" ? "ok" : "bad"}
                />
              </td>
              <td class="py-2.5 text-right font-mono text-[11px] text-ink/70">
                {formatShortDateTime(row.createdAt)}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </section>
</div>
