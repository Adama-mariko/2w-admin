<script lang="ts">
  import PageHeader from "#lib/components/layout/PageHeader.svelte"
  import { useLimitsQuery } from "#lib/hooks/useLimitsQuery.ts"
  import { formatFcfa } from "#lib/utils/format.ts"

  const limits = useLimitsQuery()

  const amount = (value: number) => formatFcfa(value, "").trim()
</script>

<PageHeader title="Plafonds" subtitle="Limites appliquées à tous les testeurs en V1" />

<div class="p-8">
  <section class="max-w-2xl rounded-2xl border border-base-300 bg-white p-6 shadow-sm">
    <header class="flex items-center justify-between">
      <h2 class="text-sm font-bold">Plafonds V1</h2>
      <span class="rounded-full bg-base-200 px-2.5 py-0.5 text-[10px] font-semibold text-muted">
        Lecture seule
      </span>
    </header>

    {#if limits.isError}
      <div class="mt-6 flex flex-col items-start gap-3 text-sm">
        <p class="text-error">Impossible de charger les plafonds.</p>
        <button
          type="button"
          class="rounded-lg border border-base-300 px-3 py-1.5 text-xs font-semibold hover:bg-base-200"
          onclick={() => limits.refetch()}
        >
          Réessayer
        </button>
      </div>
    {:else}
      <dl class="mt-4 divide-y divide-base-300">
        <div class="flex items-center justify-between gap-4 py-4">
          <div>
            <dt class="text-sm font-bold">Montant maximum par paiement</dt>
            <dd class="text-[11px] text-muted">Au-delà, le paiement est refusé dans l’app</dd>
          </div>
          <p class="tabular text-2xl font-extrabold">
            {limits.data ? amount(limits.data.maxPerPayment) : "—"}
            <span class="text-[11px] font-semibold text-muted">FCFA</span>
          </p>
        </div>
        <div class="flex items-center justify-between gap-4 py-4">
          <div>
            <dt class="text-sm font-bold">Montant maximum par mois</dt>
            <dd class="text-[11px] text-muted">Total des paiements d’un testeur sur le mois</dd>
          </div>
          <p class="tabular text-2xl font-extrabold">
            {limits.data ? amount(limits.data.maxPerMonth) : "—"}
            <span class="text-[11px] font-semibold text-muted">FCFA</span>
          </p>
        </div>
      </dl>

      <p class="mt-2 rounded-lg bg-peach px-4 py-3 text-xs text-primary">
        Le compteur mensuel repart à zéro le 1er de chaque mois.
      </p>
      <p class="mt-4 text-[11px] text-muted">
        Ces valeurs sont fixées pour la V1 et contrôlées côté serveur. Elles ne se modifient pas
        depuis l’admin.
      </p>
    {/if}
  </section>
</div>
