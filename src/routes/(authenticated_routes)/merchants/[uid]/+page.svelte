<script lang="ts">
  import { page } from "$app/state"
  import { useQueryClient } from "@tanstack/svelte-query"
  import { ArrowLeft, Check, X } from "@lucide/svelte"
  import StatusBadge from "#lib/components/entities/StatusBadge.svelte"
  import PageHeader from "#lib/components/layout/PageHeader.svelte"
  import MerchantFileTile from "#lib/components/merchants/MerchantFileTile.svelte"
  import RejectMerchantModal from "#lib/components/merchants/RejectMerchantModal.svelte"
  import { useMerchantFilesQuery } from "#lib/hooks/useMerchantFilesQuery.ts"
  import { merchantsQueryKey, useMerchantsQuery } from "#lib/hooks/useMerchantsQuery.ts"
  import { callErrorMessage } from "#lib/utils/call_errors.ts"
  import { formatFcfa } from "#lib/utils/format.ts"
  import { merchantStatusLabels, merchantTones } from "#lib/utils/merchants.ts"
  import { formatPhone } from "#lib/utils/users.ts"
  import { approveMerchantService } from "#services/admin/merchants/approve_merchant_service.ts"

  const queryClient = useQueryClient()
  const query = useMerchantsQuery()
  const merchant = $derived(query.data?.find((row) => row.id === page.params.uid))
  const files = useMerchantFilesQuery(() => merchant)

  let rejecting = $state(false)
  let approving = $state(false)
  let error = $state("")
  let approvedCode = $state<string | null>(null)

  const dateOf = (millis: number) =>
    new Date(millis).toLocaleDateString("fr-FR", { timeZone: "UTC" })

  async function approve() {
    if (!merchant || approving) return
    approving = true
    error = ""
    try {
      approvedCode = (await approveMerchantService(merchant.id)).merchantCode
      await queryClient.invalidateQueries({ queryKey: merchantsQueryKey })
    } catch (e) {
      error = callErrorMessage(e)
    } finally {
      approving = false
    }
  }
</script>

<svelte:head><title>{merchant?.shopName ?? "Marchand"} · 2W Admin</title></svelte:head>

<PageHeader
  title={merchant?.shopName ?? "Marchand"}
  subtitle={merchant
    ? `Marchands › ${merchantStatusLabels[merchant.status]} › Fiche`
    : "Marchands › Fiche"}
>
  {#snippet actions()}
    <a
      href="/merchants"
      class="inline-flex items-center gap-1.5 rounded-lg border border-base-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-primary"
    >
      <ArrowLeft size={14} aria-hidden="true" />Retour à la liste
    </a>
  {/snippet}
</PageHeader>

<div class="p-8">
  {#if query.isPending}
    <div class="grid place-items-center py-24" role="status" aria-label="Chargement">
      <span class="loading loading-spinner text-primary"></span>
    </div>
  {:else if query.isError}
    <div class="rounded-2xl bg-white p-8 text-center shadow-sm" role="alert">
      <p class="text-sm font-semibold">Impossible de charger la fiche.</p>
      <button
        type="button"
        class="btn mt-4 rounded-lg btn-primary btn-sm"
        onclick={() => query.refetch()}
      >
        Réessayer
      </button>
    </div>
  {:else if !merchant}
    <div class="rounded-2xl bg-white p-12 text-center shadow-sm">
      <p class="text-sm font-semibold">Ce marchand n’existe pas.</p>
      <a href="/merchants" class="btn mt-4 rounded-lg btn-primary btn-sm">Retour à la liste</a>
    </div>
  {:else}
    <div class="grid items-start gap-5 lg:grid-cols-2">
      <section class="rounded-2xl border border-base-300 bg-white p-6 shadow-sm">
        <div class="mb-4 flex items-start justify-between gap-3">
          <h2 class="text-sm font-bold">Demande de {merchant.shopName}</h2>
          <StatusBadge
            label={merchantStatusLabels[merchant.status]}
            tone={merchantTones[merchant.status]}
          />
        </div>
        <dl class="flex flex-col gap-3.5 text-sm">
          <div>
            <dt class="text-[11px] font-semibold text-muted">Nom de la boutique</dt>
            <dd class="font-bold">{merchant.shopName}</dd>
          </div>
          <div>
            <dt class="text-[11px] font-semibold text-muted">Lieu</dt>
            <dd class="font-bold">{merchant.location}</dd>
          </div>
          <div>
            <dt class="text-[11px] font-semibold text-muted">Responsable</dt>
            <dd class="font-bold">{merchant.ownerName} · {formatPhone(merchant.ownerPhone)}</dd>
          </div>
          <div>
            <dt class="text-[11px] font-semibold text-muted">Compte 2W lié</dt>
            <dd class="font-bold">
              {merchant.ownerCode} · inscrit le {dateOf(merchant.ownerCreatedAt)}
            </dd>
          </div>
          {#if merchant.merchantCode}
            <div>
              <dt class="text-[11px] font-semibold text-muted">ID marchand</dt>
              <dd class="font-mono font-bold">{merchant.merchantCode}</dd>
            </div>
          {/if}
          {#if merchant.status === "rejected" && merchant.rejectionReason}
            <div>
              <dt class="text-[11px] font-semibold text-muted">Motif du refus</dt>
              <dd class="font-bold">{merchant.rejectionReason}</dd>
            </div>
          {/if}
          {#if merchant.paymentsCount > 0}
            <div>
              <dt class="text-[11px] font-semibold text-muted">Paiements reçus</dt>
              <dd class="tabular font-bold">
                {merchant.paymentsCount} · {formatFcfa(merchant.paymentsTotal)}
              </dd>
            </div>
          {/if}
        </dl>
      </section>

      <section class="rounded-2xl border border-base-300 bg-white p-6 shadow-sm">
        <h2 class="mb-4 text-sm font-bold">Pièces fournies</h2>
        <div class="grid grid-cols-3 gap-3">
          <MerchantFileTile
            label="CNI recto"
            kind="id"
            url={files.data?.idFront}
            loading={files.isPending}
          />
          <MerchantFileTile
            label="CNI verso"
            kind="id"
            url={files.data?.idBack}
            loading={files.isPending}
          />
          <MerchantFileTile
            label="Photo du marchand"
            kind="photo"
            url={files.data?.photo}
            loading={files.isPending}
          />
        </div>

        {#if merchant.status === "pending"}
          <p
            class="mt-4 rounded-xl border border-peach-border bg-peach px-3 py-2.5 text-xs text-[#9a4a00]"
          >
            À la validation, l’ID marchand est attribué automatiquement, le marchand reçoit une
            notification et son QR code peut encaisser.
          </p>
          {#if error}<p class="mt-3 text-xs font-semibold text-error" role="alert">{error}</p>{/if}
          <div class="mt-4 flex justify-end gap-2">
            <button
              type="button"
              class="btn rounded-lg border-error/40 bg-white text-error btn-sm"
              onclick={() => (rejecting = true)}
              disabled={approving}
            >
              <X size={14} aria-hidden="true" />Refuser
            </button>
            <button
              type="button"
              class="btn rounded-lg btn-primary btn-sm"
              onclick={approve}
              disabled={approving}
            >
              {#if approving}<span class="loading loading-xs loading-spinner"></span>{:else}<Check
                  size={14}
                  aria-hidden="true"
                />{/if}
              Valider le marchand
            </button>
          </div>
        {:else if approvedCode}
          <p
            class="mt-4 rounded-xl bg-success/10 px-3 py-2.5 text-xs font-semibold text-success"
            role="status"
          >
            Marchand validé. ID attribué : {approvedCode}.
          </p>
        {/if}
      </section>
    </div>
  {/if}
</div>

{#if rejecting && merchant}
  <RejectMerchantModal {merchant} onclose={() => (rejecting = false)} />
{/if}
