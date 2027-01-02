<script lang="ts">
  import { ChevronRight, FlaskConical } from "@lucide/svelte"
  import { formatFcfa } from "#lib/utils/format.ts"
  import { version } from "../../../../package.json"
</script>

<section class="rounded-2xl border border-base-300 bg-white p-6 shadow-sm">
  <h2 class="text-sm font-bold">À propos</h2>

  <p
    class="mt-4 flex items-center gap-2 rounded-lg bg-peach px-4 py-3 text-xs text-primary"
    role="note"
  >
    <FlaskConical size={14} class="shrink-0" aria-hidden="true" />
    <span>
      <strong>Phase de test, argent fictif.</strong> Aucun vrai paiement n’est effectué en V1.
    </span>
  </p>

  <dl class="mt-2 divide-y divide-base-300">
    <div class="flex items-center justify-between py-4">
      <div>
        <dt class="text-sm font-bold">Version</dt>
        <dd class="text-[11px] text-muted">Admin web 2W</dd>
      </div>
      <p class="font-mono text-xs text-ink/70">v{version}</p>
    </div>
    <div class="flex items-center justify-between py-4">
      <div>
        <dt class="text-sm font-bold">Plafonds de la V1</dt>
        <dd class="text-[11px] text-muted">
          {formatFcfa(100_000)} par paiement · {formatFcfa(500_000)} par mois
        </dd>
      </div>
      <a
        href="/limits"
        class="inline-flex items-center gap-1 rounded-lg border border-base-300 px-3 py-2 text-xs font-semibold hover:bg-base-200"
      >
        Voir les plafonds<ChevronRight size={13} aria-hidden="true" />
      </a>
    </div>
  </dl>
</section>
