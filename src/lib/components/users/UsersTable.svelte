<script lang="ts">
  import { KeyRound, Plus } from "@lucide/svelte"
  import type { UserRow } from "#lib/types/user"
  import { formatFcfa } from "#lib/utils/format"
  import { formatPhone } from "#lib/utils/users"
  import StatusPill from "./StatusPill.svelte"
  import UserActionsMenu from "./UserActionsMenu.svelte"
  import UserChip from "./UserChip.svelte"

  let {
    users,
    ontopup,
    onresetpin,
    onblock,
  }: {
    users: UserRow[]
    ontopup: (user: UserRow) => void
    onresetpin: (user: UserRow) => void
    onblock: (user: UserRow) => void
  } = $props()
</script>

<div class="rounded-2xl border border-base-300 bg-white shadow-sm">
  <table class="w-full text-left">
    <thead>
      <tr class="text-[11px] font-semibold tracking-wider text-muted uppercase">
        <th class="px-5 py-3">Utilisateur</th>
        <th class="px-3 py-3">ID 2W</th>
        <th class="px-3 py-3 text-right">Solde (fictif)</th>
        <th class="px-3 py-3">Statut</th>
        <th class="px-5 py-3 text-right">Actions</th>
      </tr>
    </thead>
    <tbody>
      {#each users as user (user.uid)}
        <tr class="border-t border-base-300/70">
          <td class="px-5 py-2.5">
            <div class="flex items-center gap-3">
              <UserChip name={user.name} subtitle={formatPhone(user.phone)} size="sm" />
              {#if user.shopName}
                <span
                  class="rounded bg-peach px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-primary"
                >
                  {user.shopName}
                </span>
              {/if}
            </div>
          </td>
          <td class="px-3 py-2.5 font-mono text-[11px] text-ink/70">{user.userCode}</td>
          <td class="tabular px-3 py-2.5 text-right text-sm font-bold">
            {formatFcfa(user.balance)}
          </td>
          <td class="px-3 py-2.5"><StatusPill status={user.status} /></td>
          <td class="px-5 py-2.5">
            <div class="flex items-center justify-end gap-1.5">
              <button
                type="button"
                class="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white hover:brightness-95"
                onclick={() => ontopup(user)}
              >
                <Plus size={12} aria-hidden="true" />Créditer
              </button>
              <button
                type="button"
                class="inline-flex items-center gap-1 rounded-lg border border-base-300 bg-white px-2.5 py-1.5 text-xs font-bold hover:border-primary"
                onclick={() => onresetpin(user)}
                aria-label="Réinitialiser le PIN de {user.name}"
              >
                <KeyRound size={12} aria-hidden="true" />PIN
              </button>
              <UserActionsMenu {user} {onblock} />
            </div>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
