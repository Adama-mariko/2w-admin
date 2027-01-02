<script lang="ts">
  import { useQueryClient } from "@tanstack/svelte-query"
  import { X } from "@lucide/svelte"
  import Avatar from "#lib/components/entities/Avatar.svelte"
  import Modal from "#lib/components/ui/Modal.svelte"
  import { merchantsQueryKey } from "#lib/hooks/useMerchantsQuery.ts"
  import type { MerchantRow } from "#lib/types/merchant.ts"
  import { callErrorMessage } from "#lib/utils/call_errors.ts"
  import {
    REJECT_REASON_MAX,
    isValidRejectReason,
    quickRejectReasons,
  } from "#lib/utils/merchants.ts"
  import { formatPhone } from "#lib/utils/users.ts"
  import { rejectMerchantService } from "#services/admin/merchants/reject_merchant_service.ts"

  let { merchant, onclose }: { merchant: MerchantRow; onclose: () => void } = $props()

  const queryClient = useQueryClient()
  let reason = $state("")
  let busy = $state(false)
  let error = $state("")

  const valid = $derived(isValidRejectReason(reason))

  async function submit(event: Event) {
    event.preventDefault()
    if (!valid || busy) return
    busy = true
    error = ""
    try {
      await rejectMerchantService(merchant.id, reason.trim())
      await queryClient.invalidateQueries({ queryKey: merchantsQueryKey })
      onclose()
    } catch (e) {
      error = callErrorMessage(e)
      busy = false
    }
  }
</script>

<Modal
  title="Refuser la demande"
  description="Le marchand verra ce motif dans l’app, sur l’écran « Demande refusée »."
  {onclose}
  {busy}
>
  <form id="reject-form" class="flex flex-col gap-4" onsubmit={submit}>
    <div class="flex items-center gap-3 rounded-xl bg-base-200 p-3">
      <Avatar name={merchant.shopName} />
      <div class="min-w-0">
        <p class="truncate text-sm font-bold">{merchant.shopName}</p>
        <p class="truncate text-[11px] text-muted">
          {merchant.ownerName} · {formatPhone(merchant.ownerPhone)}
        </p>
      </div>
    </div>

    <div>
      <label class="mb-1.5 block text-[11px] font-semibold text-muted" for="reject-reason">
        Motif du refus (obligatoire)
      </label>
      <textarea
        id="reject-reason"
        class="h-24 w-full resize-none rounded-xl border border-primary bg-white px-3 py-2.5 text-sm ring-2 ring-primary/15 outline-none"
        maxlength={REJECT_REASON_MAX}
        placeholder="Expliquez au marchand ce qu’il doit corriger."
        bind:value={reason}></textarea>
      <div class="mt-2 flex flex-wrap gap-2">
        {#each quickRejectReasons as quick (quick.label)}
          <button
            type="button"
            class="rounded-full border border-base-300 bg-white px-3 py-1 text-[11px] font-semibold hover:border-primary"
            onclick={() => (reason = quick.text)}
          >
            {quick.label}
          </button>
        {/each}
      </div>
    </div>

    <p class="rounded-xl border border-peach-border bg-peach px-3 py-2.5 text-xs text-[#9a4a00]">
      Le marchand pourra contacter World-Wallet et refaire une demande.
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
      form="reject-form"
      class="btn rounded-lg btn-error btn-sm"
      disabled={!valid || busy}
    >
      {#if busy}<span class="loading loading-xs loading-spinner"></span>{:else}<X
          size={14}
          aria-hidden="true"
        />{/if}
      Refuser la demande
    </button>
  {/snippet}
</Modal>
