<script lang="ts">
  import { Ban, History, LockOpen, MoreHorizontal } from "@lucide/svelte"
  import type { UserRow } from "#lib/types/user"

  let { user, onblock }: { user: UserRow; onblock: (user: UserRow) => void } = $props()

  let open = $state(false)
</script>

<svelte:window
  onclick={() => (open = false)}
  onkeydown={(e) => e.key === "Escape" && (open = false)}
/>

<div class="relative">
  <button
    type="button"
    class="grid size-7 place-items-center rounded-lg border border-base-300 bg-white text-ink hover:border-primary"
    aria-label="Plus d’actions pour {user.name}"
    aria-haspopup="menu"
    aria-expanded={open}
    onclick={(event) => {
      event.stopPropagation()
      open = !open
    }}
  >
    <MoreHorizontal size={14} aria-hidden="true" />
  </button>
  {#if open}
    <ul
      class="absolute right-0 z-20 mt-1 w-48 rounded-xl border border-base-300 bg-white p-1 text-xs font-semibold shadow-lg"
      role="menu"
    >
      <li role="none">
        <button
          type="button"
          role="menuitem"
          class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-base-200 {user.blocked
            ? ''
            : 'text-error'}"
          onclick={() => onblock(user)}
        >
          {#if user.blocked}<LockOpen size={14} aria-hidden="true" />Débloquer le compte{:else}<Ban
              size={14}
              aria-hidden="true"
            />Bloquer le compte{/if}
        </button>
      </li>
      <li role="none">
        <a
          role="menuitem"
          class="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-base-200"
          href="/transactions?user={user.uid}"
        >
          <History size={14} aria-hidden="true" />Voir l’historique
        </a>
      </li>
    </ul>
  {/if}
</div>
