<script lang="ts" module>
  export type Tone = "ok" | "warn" | "bad" | "neutral"
</script>

<script lang="ts">
  let { label, tone }: { label: string; tone: Tone } = $props()

  const styles: Record<Tone, string> = {
    ok: "bg-success/10 text-success",
    warn: "bg-primary/10 text-primary",
    bad: "bg-error/10 text-error",
    neutral: "bg-base-200 text-muted",
  }
</script>

<span class="rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap {styles[tone]}">
  {label}
</span>
