<script lang="ts">
  import type { Snippet } from "svelte"
  import { ArrowLeft } from "@lucide/svelte"

  let {
    title,
    subtitle,
    actions,
    backHref,
    backLabel = "Retour",
  }: {
    title: string
    subtitle?: string
    actions?: Snippet
    /** Quand il est donné, une flèche de retour s'affiche à gauche du titre. */
    backHref?: string
    backLabel?: string
  } = $props()
</script>

<header class="flex items-center justify-between border-b border-base-300 bg-white px-8 py-4">
  <div class="flex items-center gap-3">
    {#if backHref}
      <a
        href={backHref}
        class="grid size-9 shrink-0 place-items-center rounded-lg border border-base-300 bg-white hover:border-primary hover:text-primary"
        aria-label={backLabel}
        title={backLabel}
      >
        <ArrowLeft size={18} aria-hidden="true" />
      </a>
    {/if}
    <div>
      <h1 class="text-lg font-bold">{title}</h1>
      {#if subtitle}<p class="text-xs text-muted">{subtitle}</p>{/if}
    </div>
  </div>
  {#if actions}<div class="flex items-center gap-2">{@render actions()}</div>{/if}
</header>
