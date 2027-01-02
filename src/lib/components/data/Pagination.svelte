<script lang="ts">
  import { ChevronLeft, ChevronRight } from "@lucide/svelte"

  let {
    page,
    pages,
    total,
    size,
    onchange,
  }: {
    page: number
    pages: number
    total: number
    size: number
    onchange: (page: number) => void
  } = $props()

  const from = $derived(total === 0 ? 0 : (page - 1) * size + 1)
  const to = $derived(Math.min(page * size, total))

  // Au plus 5 numéros autour de la page courante.
  const numbers = $derived.by(() => {
    const start = Math.max(1, Math.min(page - 2, pages - 4))
    const end = Math.min(pages, start + 4)
    return Array.from({ length: end - start + 1 }, (_, i) => start + i)
  })
</script>

<div class="mt-3 flex items-center justify-between text-xs text-muted">
  <span class="tabular">{from} – {to} sur {total}</span>
  <nav class="flex items-center gap-1" aria-label="Pagination">
    <button
      type="button"
      class="grid size-7 place-items-center rounded-lg hover:bg-white disabled:opacity-30"
      aria-label="Page précédente"
      disabled={page <= 1}
      onclick={() => onchange(page - 1)}
    >
      <ChevronLeft size={14} aria-hidden="true" />
    </button>
    {#each numbers as n (n)}
      <button
        type="button"
        class="tabular grid size-7 place-items-center rounded-lg font-semibold {n === page
          ? 'bg-ink text-white'
          : 'hover:bg-white'}"
        aria-current={n === page ? "page" : undefined}
        onclick={() => onchange(n)}
      >
        {n}
      </button>
    {/each}
    <button
      type="button"
      class="grid size-7 place-items-center rounded-lg hover:bg-white disabled:opacity-30"
      aria-label="Page suivante"
      disabled={page >= pages}
      onclick={() => onchange(page + 1)}
    >
      <ChevronRight size={14} aria-hidden="true" />
    </button>
  </nav>
</div>
