<script lang="ts">
  import type { Snippet } from "svelte"

  let { title, subtitle, actions }: { title: string; subtitle?: string; actions?: Snippet } =
    $props()
</script>

<header class="flex items-center justify-between border-b border-base-300 bg-white px-8 py-4">
  <div>
    <h1 class="text-lg font-bold">{title}</h1>
    {#if subtitle}<p class="text-xs text-muted">{subtitle}</p>{/if}
  </div>
  {#if actions}<div class="flex items-center gap-2">{@render actions()}</div>{/if}
</header>
