<script lang="ts" module>
  export type Column = {
    key: string
    label: string
    align?: "left" | "right"
    width?: string
  }
</script>

<script lang="ts" generics="T extends { id: string }">
  import type { Snippet } from "svelte"
  import EmptyState from "./EmptyState.svelte"

  let {
    rows,
    columns,
    loading = false,
    error = null,
    empty,
    cell,
    onretry,
  }: {
    rows: T[]
    columns: Column[]
    loading?: boolean
    error?: string | null
    empty: { title: string; description?: string }
    cell: Snippet<[{ row: T; column: Column }]>
    onretry?: () => void
  } = $props()
</script>

{#if loading}
  <div class="grid place-items-center py-24" role="status" aria-label="Chargement">
    <span class="loading loading-spinner text-primary"></span>
  </div>
{:else if error}
  <div class="rounded-2xl bg-white p-8 text-center shadow-sm" role="alert">
    <p class="text-sm font-semibold">{error}</p>
    {#if onretry}
      <button type="button" class="btn mt-4 rounded-lg btn-primary btn-sm" onclick={onretry}>
        Réessayer
      </button>
    {/if}
  </div>
{:else if rows.length === 0}
  <EmptyState title={empty.title} description={empty.description} />
{:else}
  <div class="rounded-2xl border border-base-300 bg-white shadow-sm">
    <table class="w-full text-left">
      <thead>
        <tr class="text-[11px] font-semibold tracking-wider text-muted uppercase">
          {#each columns as column (column.key)}
            <th
              class="px-5 py-3 {column.align === 'right' ? 'text-right' : ''}"
              style:width={column.width}
            >
              {column.label}
            </th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each rows as row (row.id)}
          <tr class="border-t border-base-300/70">
            {#each columns as column (column.key)}
              <td class="px-5 py-2.5 {column.align === 'right' ? 'text-right' : ''}">
                {@render cell({ row, column })}
              </td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{/if}
