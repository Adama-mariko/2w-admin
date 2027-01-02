<script lang="ts">
  import type { UserStatus } from "#lib/types/user"
  import { statusLabels } from "#lib/utils/users"

  let { status }: { status: UserStatus } = $props()

  const styles: Record<UserStatus, string> = {
    active: "bg-success/10 text-success",
    blocked: "bg-error/10 text-error",
    not_funded: "bg-base-200 text-muted",
  }
</script>

<span class="rounded-full px-2.5 py-1 text-[11px] font-semibold {styles[status]}">
  {statusLabels[status]}
</span>
