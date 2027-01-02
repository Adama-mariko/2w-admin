<script lang="ts">
  import { CreditCard, ImageOff, UserRound } from "@lucide/svelte"

  let {
    label,
    url,
    loading,
    kind,
  }: { label: string; url: string | null | undefined; loading: boolean; kind: "id" | "photo" } =
    $props()
</script>

{#if url}
  <a
    href={url}
    target="_blank"
    rel="noopener noreferrer"
    class="group relative block aspect-[4/3] overflow-hidden rounded-xl border border-base-300 bg-base-200"
    aria-label="{label} : ouvrir en grand"
  >
    <img src={url} alt={label} class="size-full object-cover" />
    <span
      class="absolute inset-x-0 bottom-0 bg-black/60 px-2 py-1 text-[11px] font-semibold text-white"
    >
      {label}
    </span>
  </a>
{:else}
  <div
    class="flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-base-300 bg-base-200/50 px-2 text-center text-[11px] font-semibold text-muted"
    role={loading ? "status" : undefined}
  >
    {#if loading}
      <span class="loading loading-xs loading-spinner"></span>
    {:else if kind === "id"}
      <CreditCard size={18} aria-hidden="true" />
    {:else}
      <UserRound size={18} aria-hidden="true" />
    {/if}
    <span>{label}</span>
    {#if !loading}<span class="flex items-center gap-1 font-normal">
        <ImageOff size={11} aria-hidden="true" />Introuvable
      </span>{/if}
  </div>
{/if}
