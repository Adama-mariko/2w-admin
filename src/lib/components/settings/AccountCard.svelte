<script lang="ts">
  import { Lock } from "@lucide/svelte"
  import Avatar from "#lib/components/entities/Avatar.svelte"
  import { session } from "#lib/stores/auth.svelte"
  import { authErrorMessage, errorCode } from "#lib/utils/auth_errors.ts"
  import { updateDisplayNameService } from "#services/admin/auth/update_display_name_service.ts"

  const profile = $derived(session.profile)
  let name = $state(session.profile?.name ?? "")
  let saving = $state(false)
  let error = $state<string | null>(null)
  let saved = $state(false)

  const trimmed = $derived(name.trim())
  const changed = $derived(trimmed.length > 0 && trimmed !== profile?.name)

  async function save(event: SubmitEvent) {
    event.preventDefault()
    if (!changed || saving) return
    saving = true
    error = null
    saved = false
    try {
      await updateDisplayNameService(trimmed)
      session.setName(trimmed)
      saved = true
    } catch (err) {
      error = authErrorMessage(errorCode(err))
    } finally {
      saving = false
    }
  }
</script>

<section class="rounded-2xl border border-base-300 bg-white p-6 shadow-sm">
  <h2 class="text-sm font-bold">Mon compte</h2>

  <div class="mt-4 flex items-center gap-3 rounded-xl bg-base-200 p-3">
    <Avatar name={profile?.name ?? ""} />
    <div>
      <p class="text-sm font-bold">{profile?.name ?? "—"}</p>
      <p class="text-[11px] text-muted">Administrateur</p>
    </div>
  </div>

  <form class="mt-4 flex flex-col gap-4" onsubmit={save}>
    <label class="flex flex-col gap-1.5 text-[11px] font-semibold">
      Nom
      <input
        type="text"
        class="rounded-lg border border-base-300 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-primary"
        maxlength="60"
        autocomplete="name"
        bind:value={name}
        oninput={() => (saved = false)}
      />
    </label>

    <div class="flex flex-col gap-1.5 text-[11px] font-semibold">
      <span id="email-label">E-mail (lecture seule)</span>
      <div
        class="flex items-center justify-between rounded-lg border border-base-300 bg-base-200 px-3 py-2.5 text-sm font-normal text-muted"
        aria-labelledby="email-label"
      >
        <span>{profile?.email ?? "—"}</span>
        <Lock size={14} aria-hidden="true" />
      </div>
    </div>

    <div class="flex flex-col gap-1.5 text-[11px] font-semibold">
      <span id="role-label">Rôle</span>
      <div class="rounded-lg border border-base-300 bg-base-200 px-3 py-2.5">
        <span
          class="rounded-full bg-ink px-2.5 py-0.5 text-[10px] font-bold text-white"
          aria-labelledby="role-label"
        >
          Administrateur
        </span>
      </div>
    </div>

    {#if changed || saved || error}
      <div class="flex items-center justify-between gap-3">
        <p class="text-xs {error ? 'text-error' : 'text-success'}" role="status">
          {error ?? (saved ? "Nom enregistré." : "")}
        </p>
        {#if changed}
          <button
            type="submit"
            class="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white hover:brightness-95 disabled:opacity-50"
            disabled={saving}
          >
            {saving ? "Enregistrement…" : "Enregistrer le nom"}
          </button>
        {/if}
      </div>
    {/if}
  </form>
</section>
