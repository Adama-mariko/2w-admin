<script lang="ts">
  import { useQueryClient } from "@tanstack/svelte-query"
  import Modal from "#lib/components/ui/Modal.svelte"
  import { topUpsQueryKey } from "#lib/hooks/useTopUpsQuery.ts"
  import { usersQueryKey } from "#lib/hooks/useUsersQuery"
  import type { UserRow } from "#lib/types/user"
  import { callErrorMessage } from "#lib/utils/call_errors"
  import { formatFcfa } from "#lib/utils/format"
  import { formatPhone, newIdempotencyKey } from "#lib/utils/users"
  import { topUpService } from "#services/admin/users/top_up_service"
  import UserChip from "./UserChip.svelte"

  let { user, onclose }: { user: UserRow; onclose: () => void } = $props()

  const quickAmounts = [10_000, 25_000, 50_000, 100_000]
  const queryClient = useQueryClient()

  let amount = $state(50_000)
  let busy = $state(false)
  let error = $state("")
  // Une seule clé par ouverture : un double clic ou un nouvel essai ne crédite qu’une fois.
  const idempotencyKey = newIdempotencyKey()

  const valid = $derived(Number.isInteger(amount) && amount >= 1 && amount <= 10_000_000)

  function onInput(event: Event) {
    const digits = (event.currentTarget as HTMLInputElement).value.replace(/\D/g, "")
    amount = digits ? Math.min(Number(digits), 10_000_000) : 0
  }

  async function submit(event: Event) {
    event.preventDefault()
    if (!valid || busy) return
    busy = true
    error = ""
    try {
      await topUpService({ userUid: user.uid, amount, idempotencyKey })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: usersQueryKey }),
        queryClient.invalidateQueries({ queryKey: topUpsQueryKey }),
      ])
      onclose()
    } catch (e) {
      error = callErrorMessage(e)
      busy = false
    }
  }
</script>

<Modal
  title="Créditer un compte"
  description="Le montant est ajouté au solde fictif du testeur. Il le voit tout de suite dans l’app."
  {onclose}
  {busy}
>
  <form id="topup-form" class="flex flex-col gap-4" onsubmit={submit}>
    <div class="rounded-xl bg-base-200 p-3">
      <UserChip
        name={user.name}
        subtitle="{user.userCode} · {formatPhone(user.phone)} · solde actuel {formatFcfa(
          user.balance,
        )}"
      />
    </div>

    <div>
      <label class="mb-1.5 block text-[11px] font-semibold text-muted" for="topup-amount">
        Montant à créditer
      </label>
      <div
        class="flex items-center rounded-xl border border-primary bg-white px-3 py-2.5 ring-2 ring-primary/15"
      >
        <input
          id="topup-amount"
          class="tabular w-full bg-transparent text-lg font-bold outline-none"
          inputmode="numeric"
          autocomplete="off"
          value={amount > 0 ? formatFcfa(amount, "").trim() : ""}
          oninput={onInput}
        />
        <span class="text-xs font-semibold text-muted">FCFA</span>
      </div>
      <div class="mt-2 flex flex-wrap gap-2">
        {#each quickAmounts as quick (quick)}
          <button
            type="button"
            class="tabular rounded-full border px-3 py-1 text-xs font-semibold transition-colors {amount ===
            quick
              ? 'border-primary bg-peach text-primary'
              : 'border-base-300 bg-white hover:border-primary'}"
            onclick={() => (amount = quick)}
          >
            {formatFcfa(quick, "").trim()}
          </button>
        {/each}
      </div>
    </div>

    <div>
      <label class="mb-1.5 block text-[11px] font-semibold text-muted" for="topup-reason">
        Motif (affiché dans l’historique du testeur)
      </label>
      <input
        id="topup-reason"
        class="w-full rounded-xl border border-base-300 bg-base-200 px-3 py-2.5 text-sm text-muted"
        value="Recharge World-Wallet"
        readonly
      />
    </div>

    <p class="rounded-xl border border-peach-border bg-peach px-3 py-2.5 text-xs text-[#9a4a00]">
      La recharge est enregistrée dans l’historique des recharges avec votre nom et l’heure.
    </p>

    {#if error}<p class="text-xs font-semibold text-error" role="alert">{error}</p>{/if}
  </form>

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
      type="submit"
      form="topup-form"
      class="btn rounded-lg btn-primary btn-sm"
      disabled={!valid || busy}
    >
      {#if busy}<span class="loading loading-xs loading-spinner"></span>{/if}
      Créditer {valid ? formatFcfa(amount) : ""}
    </button>
  {/snippet}
</Modal>
