<script lang="ts">
  import { Eye, EyeOff } from "@lucide/svelte"
  import BrandLogo from "#lib/components/layout/BrandLogo.svelte"
  import { session } from "#lib/stores/auth.svelte"
  import { authErrorMessage, errorCode } from "#lib/utils/auth_errors"
  import { resetPasswordService } from "#services/admin/auth/reset_password_service"
  import { signInService } from "#services/admin/auth/sign_in_service"

  let email = $state("")
  let password = $state("")
  let stayConnected = $state(true)
  let showPassword = $state(false)
  let loading = $state(false)
  let error = $state("")
  let info = $state("")

  const canSubmit = $derived(email.trim().length > 0 && password.length > 0 && !loading)

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    if (!canSubmit) return
    loading = true
    error = ""
    info = ""
    session.denied = false
    try {
      await signInService(email, password, stayConnected)
      // La garde de routes (+layout.svelte) ouvre le tableau de bord, ou refuse un compte non admin.
    } catch (e) {
      error = authErrorMessage(errorCode(e))
    } finally {
      loading = false
    }
  }

  async function forgotPassword() {
    error = ""
    info = ""
    if (!email.trim()) {
      error = "Saisissez d’abord votre adresse e-mail."
      return
    }
    try {
      await resetPasswordService(email)
    } catch (e) {
      // Même réponse qu’en cas de succès pour ne pas révéler quels e-mails existent.
      if (errorCode(e) !== "auth/user-not-found") {
        error = authErrorMessage(errorCode(e))
        return
      }
    }
    info = "Si ce compte existe, un e-mail de réinitialisation vient d’être envoyé."
  }
</script>

<svelte:head><title>Connexion · 2W Admin</title></svelte:head>

<div class="grid min-h-screen lg:grid-cols-2">
  <section class="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col">
    <div class="flex items-center gap-3">
      <BrandLogo size={44} />
      <div>
        <p class="text-sm leading-tight font-bold">2W Admin</p>
        <p class="text-xs text-white/50">World-Wallet · Lomé</p>
      </div>
    </div>
    <div class="my-auto max-w-md">
      <h2 class="text-4xl leading-tight font-extrabold">
        Gérez <span class="text-primary">2W</span> en toute simplicité.
      </h2>
      <p class="mt-4 text-sm leading-relaxed text-white/60">
        Utilisateurs, marchands, recharges et statistiques de la phase de test, au même endroit.
      </p>
    </div>
    <p class="text-xs text-white/40">© 2026 World-Wallet</p>
    <div
      class="pointer-events-none absolute -right-24 -bottom-24 size-[26rem] rounded-full border-[3.25rem] border-primary/90"
      aria-hidden="true"
    ></div>
  </section>

  <section class="flex items-center justify-center bg-white p-8">
    <form class="w-full max-w-sm" onsubmit={submit} novalidate>
      <div class="mb-8 flex items-center gap-3 lg:hidden">
        <BrandLogo size={40} />
        <p class="text-sm font-bold">2W Admin</p>
      </div>
      <h1 class="text-2xl font-extrabold">Connexion</h1>
      <p class="mt-1 mb-6 text-sm text-muted">Espace réservé aux administrateurs 2W.</p>

      {#if session.denied}
        <p class="mb-4 alert text-sm alert-error" role="alert">
          Ce compte n’a pas accès à l’administration 2W.
        </p>
      {/if}

      <label class="mb-1 block text-xs font-semibold" for="email">E-mail</label>
      <input
        id="email"
        type="email"
        class="input mb-4 w-full"
        autocomplete="username"
        placeholder="vous@world-wallet.tg"
        bind:value={email}
      />

      <label class="mb-1 block text-xs font-semibold" for="password">Mot de passe</label>
      <div class="relative mb-3">
        <input
          id="password"
          type={showPassword ? "text" : "password"}
          class="input w-full pr-11"
          autocomplete="current-password"
          bind:value={password}
        />
        <button
          type="button"
          class="btn absolute top-1/2 right-1.5 btn-square -translate-y-1/2 btn-ghost btn-sm"
          onclick={() => (showPassword = !showPassword)}
          aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        >
          {#if showPassword}<EyeOff size={16} aria-hidden="true" />{:else}<Eye
              size={16}
              aria-hidden="true"
            />{/if}
        </button>
      </div>

      <div class="mb-4 flex items-center justify-between text-xs">
        <label class="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            class="checkbox checkbox-xs checkbox-primary"
            bind:checked={stayConnected}
          />
          Rester connecté
        </label>
        <button
          type="button"
          class="font-semibold text-primary hover:underline"
          onclick={forgotPassword}
        >
          Mot de passe oublié ?
        </button>
      </div>

      {#if error}
        <p class="mb-3 text-sm text-error" role="alert">{error}</p>
      {/if}
      {#if info}
        <p class="mb-3 text-sm text-success" role="status">{info}</p>
      {/if}

      <button type="submit" class="btn w-full btn-primary" disabled={!canSubmit}>
        {#if loading}<span class="loading loading-sm loading-spinner"></span>{/if}
        Se connecter
      </button>
    </form>
  </section>
</div>
