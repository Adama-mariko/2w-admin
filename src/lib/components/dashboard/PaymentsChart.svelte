<script lang="ts">
  import type { DayBar } from "#lib/types/stats.ts"
  import { amountUnit, axisMax } from "#lib/utils/dashboard.ts"
  import { formatFcfa } from "#lib/utils/format.ts"

  let { bars }: { bars: DayBar[] } = $props()

  const unit = $derived(amountUnit(bars))
  const max = $derived(axisMax(bars, unit))
  const ticks = $derived([max, (max * 3) / 4, max / 2, max / 4, 0].map((n) => Math.round(n)))
  const percent = (value: number) => `${Math.min(100, (value / max) * 100)}%`
</script>

<div>
  <div class="flex h-44 gap-3">
    <div class="tabular flex flex-col justify-between pb-6 text-[10px] text-muted">
      {#each ticks as tick, index (index)}<span>{tick}</span>{/each}
    </div>
    <div class="flex flex-1 items-end justify-between gap-2 border-b border-base-300 pb-0">
      {#each bars as bar (bar.day)}
        <div class="flex h-full flex-1 flex-col items-center justify-end">
          <div
            class="flex h-[calc(100%-1.5rem)] w-full items-end justify-center gap-1"
            role="img"
            aria-label="{bar.label} : {bar.count} paiement{bar.count > 1 ? 's' : ''}, {formatFcfa(
              bar.amount,
            )}"
          >
            <div
              class="w-full max-w-5 rounded-t bg-primary"
              style:height={percent(bar.count)}
              title="{bar.count} paiement{bar.count > 1 ? 's' : ''}"
            ></div>
            <div
              class="w-full max-w-5 rounded-t bg-ink"
              style:height={percent(bar.amount / unit)}
              title={formatFcfa(bar.amount)}
            ></div>
          </div>
          <span class="mt-1.5 h-4 text-[10px] text-muted">{bar.label}</span>
        </div>
      {/each}
    </div>
  </div>
  <div class="mt-3 flex gap-5 text-[11px] text-muted">
    <span class="inline-flex items-center gap-1.5">
      <span class="size-2.5 rounded-sm bg-primary"></span>Nombre de paiements
    </span>
    <span class="inline-flex items-center gap-1.5">
      <span class="size-2.5 rounded-sm bg-ink"></span>Montant (× {formatFcfa(unit)})
    </span>
  </div>
</div>
