<script lang="ts">
  let { title, description }: { title: string; description?: string } = $props()
</script>

<div class="rounded-2xl bg-white p-12 text-center shadow-sm">
  <p class="text-sm font-semibold">{title}</p>
  {#if description}<p class="mt-1 text-xs text-muted">{description}</p>{/if}
</div>
