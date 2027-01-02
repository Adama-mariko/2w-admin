<script lang="ts">
  import { initialsOf } from "#lib/utils/format"
  import { formatPhone } from "#lib/utils/users"

  let {
    name,
    subtitle,
    size = "md",
  }: { name: string; subtitle: string; size?: "sm" | "md" } = $props()
</script>

<div class="flex items-center gap-3">
  <span
    class="grid shrink-0 place-items-center rounded-full font-bold {size === 'md'
      ? 'size-10 bg-primary text-sm text-white'
      : 'size-8 bg-peach text-xs text-primary'}"
    aria-hidden="true"
  >
    {initialsOf(name)}
  </span>
  <div class="min-w-0">
    <p class="truncate text-sm font-bold">{name}</p>
    <p class="truncate text-[11px] text-muted">{subtitle}</p>
  </div>
</div>
