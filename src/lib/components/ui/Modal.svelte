<script lang="ts">
  import type { Snippet } from "svelte"

  let {
    title,
    description,
    onclose,
    busy = false,
    children,
    footer,
  }: {
    title: string
    description?: string
    onclose: () => void
    /** Pendant un appel en cours, on ne ferme pas la fenêtre. */
    busy?: boolean
    children: Snippet
    footer: Snippet
  } = $props()

  let dialog = $state<HTMLDialogElement>()

  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal()
  })

  function requestClose() {
    if (!busy) onclose()
  }
</script>

<dialog
  bind:this={dialog}
  class="m-auto w-[min(92vw,26rem)] rounded-2xl bg-white p-0 text-base-content shadow-2xl backdrop:bg-black/50"
  aria-labelledby="modal-title"
  oncancel={(event) => {
    event.preventDefault()
    requestClose()
  }}
  onclick={(event) => {
    if (event.target === dialog) requestClose()
  }}
>
  <div class="flex flex-col gap-4 p-6">
    <div>
      <h2 id="modal-title" class="text-base font-bold">{title}</h2>
      {#if description}<p class="mt-1 text-xs leading-relaxed text-muted">{description}</p>{/if}
    </div>
    {@render children()}
    <div class="mt-1 flex items-center justify-end gap-2">{@render footer()}</div>
  </div>
</dialog>
