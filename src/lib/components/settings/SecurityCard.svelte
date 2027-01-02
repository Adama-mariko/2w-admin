<script lang="ts">
  import { Eye, EyeOff, RotateCcw } from "@lucide/svelte"
  import { authErrorMessage, errorCode } from "#lib/utils/auth_errors.ts"
  import { callErrorMessage } from "#lib/utils/call_errors.ts"
  import { passwordFormError } from "#lib/utils/password.ts"
  import { changePasswordService } from "#services/admin/auth/change_password_service.ts"
  import { revokeSessionsService } from "#services/admin/auth/revoke_sessions_service.ts"
  import { signOutService } from "#services/admin/auth/sign_out_service.ts"

  let current = $state("")
  let next = $state("")
  let confirm = $state("")
  let showNext = $state(false)
  let saving = $state(false)
  let error = $state<string | null>(null)
  let done = $state(false)

  let revoking = $state(false)
  let confirmingRevoke = $state(false)
  let revokeError = $state<string | null>(null)

  async function changePassword(event: SubmitEvent) {
    event.preventDefault()
    if (saving) return
    done = false
    error = passwordFormError({ current, next, confirm })
    if (error) return
    saving = true
    try {
      await changePasswordService(current, next)
      current = next = confirm = ""
      done = true
    } catch (err) {
      error = authErrorMessage(errorCode(err))
    } finally {
      saving = false
    }
  }

  async function revokeAll() {
    if (revoking) return
    revoking = true
    revokeError = null
    try {
      await revokeSessionsService()
      // Cette session est coupée aussi : retour à la connexion.
      await signOutService()
    } catch (err) {
      revokeError = callErrorMessage(err)
      revoking = false
    }
  }

  const inputClass =
    "rounded-lg border border-base-300 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-primary"
</script>

<section class="rounded-2xl border border-base-300 bg-white p-6 shadow-sm">
  <h2 class="text-sm font-bold">Sécurité</h2>

  <form class="mt-4 flex flex-col gap-4" onsubmit={changePassword}>
    <label class="flex flex-col gap-1.5 text-[11px] font-semibold">
      Mot de passe actuel
      <input
        type="password"
        class={inputClass}
        autocomplete="current-password"
        bind:value={current}
      />
    </label>

    <div class="flex flex-col gap-1.5 text-[11px] font-semibold">
      <label for="new-password">Nouveau mot de passe</label>
      <div class="relative">
        <input
          id="new-password"
          type={showNext ? "text" : "password"}
          class="{inputClass} w-full pr-10"
          autocomplete="new-password"
          bind:value={next}
        />
        <button
          type="button"
          class="absolute inset-y-0 right-3 text-muted hover:text-ink"
          aria-label={showNext ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          onclick={() => (showNext = !showNext)}
        >
          {#if showNext}<EyeOff size={16} />{:else}<Eye size={16} />{/if}
        </button>
      </div>
      <span class="font-normal text-muted">8 caractères minimum, avec au moins un chiffre</span>
    </div>

    <label class="flex flex-col gap-1.5 text-[11px] font-semibold">
      Confirmer le nouveau mot de passe
      <input type="password" class={inputClass} autocomplete="new-password" bind:value={confirm} />
    </label>

    <div class="flex items-center justify-between gap-3">
      <p class="text-xs {error ? 'text-error' : 'text-success'}" role="status">
        {error ?? (done ? "Mot de passe modifié." : "")}
      </p>
      <button
        type="submit"
        class="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white hover:brightness-95 disabled:opacity-50"
        disabled={saving}
      >
        {saving ? "Modification…" : "Changer le mot de passe"}
      </button>
    </div>
  </form>

  <div class="mt-6 flex items-center justify-between gap-4 border-t border-base-300 pt-4">
    <div>
      <p class="text-sm font-bold">Se déconnecter de tous les appareils</p>
      <p class="text-[11px] text-muted">
        Ferme toutes les sessions ouvertes, y compris celle-ci : vous devrez vous reconnecter.
      </p>
      {#if revokeError}<p class="mt-1 text-xs text-error" role="alert">{revokeError}</p>{/if}
    </div>
    {#if confirmingRevoke}
      <div class="flex shrink-0 items-center gap-2">
        <button
          type="button"
          class="rounded-lg px-3 py-2 text-xs font-semibold hover:bg-base-200"
          disabled={revoking}
          onclick={() => (confirmingRevoke = false)}
        >
          Annuler
        </button>
        <button
          type="button"
          class="rounded-lg bg-error px-3 py-2 text-xs font-bold text-white hover:brightness-95 disabled:opacity-50"
          disabled={revoking}
          onclick={revokeAll}
        >
          {revoking ? "Déconnexion…" : "Confirmer"}
        </button>
      </div>
    {:else}
      <button
        type="button"
        class="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-error/40 px-3 py-2 text-xs font-bold text-error hover:bg-error/5"
        onclick={() => (confirmingRevoke = true)}
      >
        <RotateCcw size={13} aria-hidden="true" />Tout déconnecter
      </button>
    {/if}
  </div>
</section>
