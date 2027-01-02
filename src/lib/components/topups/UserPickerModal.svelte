<script lang="ts">
  import { Search } from "@lucide/svelte"
  import Avatar from "#lib/components/entities/Avatar.svelte"
  import Modal from "#lib/components/ui/Modal.svelte"
  import type { UserRow } from "#lib/types/user.ts"
  import { formatFcfa } from "#lib/utils/format.ts"
  import { matchesUserQuery } from "#lib/utils/topups.ts"
  import { formatPhone } from "#lib/utils/users.ts"

  let {
    users,
    onpick,
    onclose,
  }: { users: UserRow[]; onpick: (user: UserRow) => void; onclose: () => void } = $props()

  let search = $state("")
  const matches = $derived(users.filter((user) => matchesUserQuery(user, search)))
</script>

<Modal
  title="Nouvelle recharge"
  description="Choisissez le testeur dont vous voulez créditer le solde fictif."
  {onclose}
>
  <div class="flex flex-col gap-3">
    <label
      class="flex items-center gap-2 rounded-xl border border-base-300 bg-white px-3 py-2.5 text-sm"
    >
      <Search size={14} class="text-muted" aria-hidden="true" />
      <input
        class="w-full bg-transparent outline-none placeholder:text-muted"
        placeholder="Nom, numéro ou ID 2W…"
        aria-label="Rechercher un testeur"
        bind:value={search}
      />
    </label>

    {#if matches.length === 0}
      <p class="py-6 text-center text-xs text-muted">Aucun testeur ne correspond.</p>
    {:else}
      <ul class="flex max-h-64 flex-col gap-1 overflow-y-auto" aria-label="Testeurs">
        {#each matches as user (user.uid)}
          <li>
            <button
              type="button"
              class="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-base-200 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={user.blocked}
              onclick={() => onpick(user)}
            >
              <Avatar name={user.name} size="sm" />
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-bold">{user.name}</span>
                <span class="block truncate text-[11px] text-muted">
                  {user.userCode} · {formatPhone(user.phone)}
                </span>
              </span>
              <span class="tabular text-xs font-semibold">
                {user.blocked ? "Bloqué" : formatFcfa(user.balance)}
              </span>
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  </div>

  {#snippet footer()}
    <button type="button" class="btn rounded-lg border-base-300 bg-white btn-sm" onclick={onclose}>
      Annuler
    </button>
  {/snippet}
</Modal>
