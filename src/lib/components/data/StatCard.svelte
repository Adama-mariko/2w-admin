<script lang="ts">
  import type { Component } from "svelte"

  let {
    title,
    value,
    hint,
    icon: Icon,
    highlight = false,
  }: {
    title: string
    value: string
    hint: string
    icon: Component<{ size?: number }>
    /** Carte orange pour l'indicateur principal. */
    highlight?: boolean
  } = $props()
</script>

<div
  class="flex flex-col gap-1 rounded-2xl border p-5 shadow-sm {highlight
    ? 'border-primary bg-primary text-white'
    : 'border-base-300 bg-white'}"
>
  <div class="flex items-start justify-between">
    <p class="text-[11px] font-semibold {highlight ? 'text-white/80' : 'text-muted'}">{title}</p>
    <span
      class="grid size-8 place-items-center rounded-lg {highlight
        ? 'bg-white/20 text-white'
        : 'bg-peach text-primary'}"
    >
      <Icon size={16} />
    </span>
  </div>
  <p class="tabular text-3xl font-bold">{value}</p>
  <p class="text-[11px] leading-snug {highlight ? 'text-white/85' : 'text-muted'}">{hint}</p>
</div>
