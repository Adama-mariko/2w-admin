<script lang="ts">
  import { useQueryClient } from "@tanstack/svelte-query"
  import { Ban } from "@lucide/svelte"
  import Modal from "#lib/components/ui/Modal.svelte"
  import { usersQueryKey } from "#lib/hooks/useUsersQuery"
  import type { UserRow } from "#lib/types/user"
  import { callErrorMessage } from "#lib/utils/call_errors"
  import { formatFcfa } from "#lib/utils/format"
  import { formatPhone } from "#lib/utils/users"
  import { setUserBlockedService } from "#services/admin/users/set_user_blocked_service"
  import UserChip from "./UserChip.svelte"

  let { user, onclose }: { user: UserRow; onclose: () => void } = $props()

  const queryClient = useQueryClient()
  const unblocking = $derived(user.blocked)
  let busy = $state(false)
  let error = $state("")

  async function confirm() {
    if (busy) return
    busy = true
    error = ""
    try {
      await setUserBlockedService(user.uid, !unblocking)
      await queryClient.invalidateQueries({ queryKey: usersQueryKey })
      onclose()
    } catch (e) {
      error = callErrorMessage(e)
      busy = false
    }
  }
</script>

<Modal
  title={unblocking ? "Débloquer le compte" : "Bloquer le compte"}
  description={unblocking
    ? "Le testeur pourra de nouveau se connecter et payer."
    : "Le testeur ne pourra plus se connecter ni payer jusqu’à ce que vous le débloquiez."}
  {onclose}
  {busy}
>
  <div class="rounded-xl bg-base-200 p-3">
    <UserChip
      name={user.name}
      subtitle="{user.userCode} · {formatPhone(user.phone)} · solde {formatFcfa(user.balance)}"
    />
  </div>

  {#if !unblocking}
    <p
      class="rounded-xl border border-error/25 bg-error/10 px-3 py-2.5 text-xs text-error"
      role="note"
    >
      Dans l’app, il verra l’écran « Compte bloqué par l’administrateur ».
    </p>
    <p class="text-xs">
      <span class="font-bold">À distinguer :</span> après 3 PIN faux, le compte se bloque tout seul 15
      minutes. La réinitialisation du PIN le débloque avant.
    </p>
  {/if}
  {#if error}<p class="text-xs font-semibold text-error" role="alert">{error}</p>{/if}

  {#snippet footer()}
    <button
      type="button"
      class="btn rounded-lg border-base-300 bg-white btn-sm"
      onclick={onclose}
      disabled={busy}
    >
      Annuler
    </button>
    <button
      type="button"
      class="btn rounded-lg btn-sm {unblocking ? 'btn-primary' : 'btn-neutral'}"
      onclick={confirm}
      disabled={busy}
    >
      {#if busy}<span class="loading loading-xs loading-spinner"></span>{:else if !unblocking}<Ban
          size={14}
          aria-hidden="true"
        />{/if}
      {unblocking ? "Débloquer le compte" : "Bloquer le compte"}
    </button>
  {/snippet}
</Modal>
