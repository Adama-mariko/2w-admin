<script lang="ts">
  import { initialsOf } from "#lib/utils/format.ts"

  let { name, size = "md" }: { name: string; size?: "sm" | "md" } = $props()
</script>

<span
  class="grid shrink-0 place-items-center rounded-full font-bold {size === 'md'
    ? 'size-10 bg-primary text-sm text-white'
    : 'size-8 bg-peach text-xs text-primary'}"
  aria-hidden="true"
>
  {initialsOf(name)}
</span>
