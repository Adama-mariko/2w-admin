<script lang="ts">
  import { useQueryClient } from "@tanstack/svelte-query"
  import { KeyRound } from "@lucide/svelte"
  import Modal from "#lib/components/ui/Modal.svelte"
  import { usersQueryKey } from "#lib/hooks/useUsersQuery"
  import type { UserRow } from "#lib/types/user"
  import { callErrorMessage } from "#lib/utils/call_errors"
  import { formatPhone } from "#lib/utils/users"
  import { resetPinService } from "#services/admin/users/reset_pin_service"
  import UserChip from "./UserChip.svelte"

  let { user, onclose }: { user: UserRow; onclose: () => void } = $props()

  const queryClient = useQueryClient()
  let busy = $state(false)
  let error = $state("")
  /** Le PIN temporaire n’est renvoyé qu’une fois : on l’affiche ici pour le transmettre. */
  let temporaryPin = $state<string | null>(null)

  async function confirm() {
    if (busy) return
    busy = true
    error = ""
    try {
      temporaryPin = (await resetPinService(user.uid)).temporaryPin
      await queryClient.invalidateQueries({ queryKey: usersQueryKey })
    } catch (e) {
      error = callErrorMessage(e)
    } finally {
      busy = false
    }
  }
</script>

<Modal
  title={temporaryPin ? "PIN réinitialisé" : "Réinitialiser le code PIN"}
  description={temporaryPin
    ? "Transmettez ce PIN temporaire au testeur (WhatsApp). Il ne sera plus affiché."
    : "Le testeur a oublié son PIN. Son ancien code ne marchera plus."}
  {onclose}
  {busy}
>
  <div class="rounded-xl bg-base-200 p-3">
    <UserChip name={user.name} subtitle="{user.userCode} · {formatPhone(user.phone)}" />
  </div>

  {#if temporaryPin}
    <div class="rounded-xl border border-peach-border bg-peach px-3 py-4 text-center">
      <p class="text-[11px] font-semibold text-muted">PIN temporaire</p>
      <p class="tabular mt-1 text-3xl font-bold tracking-[0.5em]" data-testid="temporary-pin">
        {temporaryPin}
      </p>
    </div>
    <p class="text-xs font-semibold">
      À sa prochaine connexion, l’app lui demandera de créer un nouveau PIN à 4 chiffres.
    </p>
  {:else}
    <p
      class="rounded-xl border border-error/25 bg-error/10 px-3 py-2.5 text-xs text-error"
      role="note"
    >
      Vérifiez l’identité du testeur avant de continuer (appel ou rencontre).
    </p>
    <p class="text-xs font-semibold">
      À sa prochaine connexion, l’app lui demandera de créer un nouveau PIN à 4 chiffres.
    </p>
    {#if error}<p class="text-xs font-semibold text-error" role="alert">{error}</p>{/if}
  {/if}

  {#snippet footer()}
    {#if temporaryPin}
      <button type="button" class="btn rounded-lg btn-neutral btn-sm" onclick={onclose}>
        Terminé
      </button>
    {:else}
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
        class="btn rounded-lg btn-neutral btn-sm"
        onclick={confirm}
        disabled={busy}
      >
        {#if busy}<span class="loading loading-xs loading-spinner"></span>{:else}<KeyRound
            size={14}
            aria-hidden="true"
          />{/if}
        Réinitialiser le PIN
      </button>
    {/if}
  {/snippet}
</Modal>
