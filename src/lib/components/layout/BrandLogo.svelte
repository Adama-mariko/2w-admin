<script lang="ts">
  let { size = 40 }: { size?: number } = $props()
</script>

<div
  class="inline-flex shrink-0 items-center justify-center bg-ink font-black text-primary ring-1 ring-white/15"
  style="width:{size}px;height:{size}px;border-radius:{size * 0.27}px;font-size:{size *
    0.4}px;letter-spacing:-0.5px"
  role="img"
  aria-label="2W"
>
  2W
</div>
