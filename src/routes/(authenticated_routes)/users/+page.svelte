<script lang="ts">
  import { Search } from "@lucide/svelte"
  import PageHeader from "#lib/components/layout/PageHeader.svelte"
  import BlockModal from "#lib/components/users/BlockModal.svelte"
  import ResetPinModal from "#lib/components/users/ResetPinModal.svelte"
  import TopUpModal from "#lib/components/users/TopUpModal.svelte"
  import UsersTable from "#lib/components/users/UsersTable.svelte"
  import { useUsersQuery } from "#lib/hooks/useUsersQuery"
  import type { UserFilter, UserRow } from "#lib/types/user"
  import { matchesFilter, matchesSearch } from "#lib/utils/users"

  const query = useUsersQuery()

  const tabs: { id: UserFilter; label: string }[] = [
    { id: "all", label: "Tous" },
    { id: "active", label: "Actifs" },
    { id: "not_funded", label: "Non rechargés" },
    { id: "blocked", label: "Bloqués" },
  ]

  let filter = $state<UserFilter>("all")
  let search = $state("")
  // L’utilisateur visé par une fenêtre ouverte (on relit ses données à jour dans la liste).
  let topUpUid = $state<string | null>(null)
  let resetPinUid = $state<string | null>(null)
  let blockUid = $state<string | null>(null)

  const users = $derived(query.data ?? [])
  const visible = $derived(
    users.filter((user) => matchesFilter(user, filter) && matchesSearch(user, search)),
  )
  const find = (uid: string | null): UserRow | undefined =>
    uid ? users.find((user) => user.uid === uid) : undefined
  const topUpUser = $derived(find(topUpUid))
  const resetPinUser = $derived(find(resetPinUid))
  const blockUser = $derived(find(blockUid))
</script>

<svelte:head><title>Utilisateurs · 2W Admin</title></svelte:head>

<PageHeader title="Utilisateurs" subtitle="Testeurs inscrits sur l’app mobile" />

<div class="flex flex-col gap-4 p-8">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="flex gap-2" role="tablist" aria-label="Filtrer les utilisateurs">
      {#each tabs as tab (tab.id)}
        <button
          type="button"
          role="tab"
          aria-selected={filter === tab.id}
          class="inline-flex items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors {filter ===
          tab.id
            ? 'border-ink bg-ink text-white'
            : 'border-base-300 bg-white hover:border-ink'}"
          onclick={() => (filter = tab.id)}
        >
          {tab.label}
          {#if tab.id === "all" && users.length > 0}
            <span class="rounded-full bg-primary px-1.5 text-[10px] font-bold text-white">
              {users.length}
            </span>
          {/if}
        </button>
      {/each}
    </div>
    <label
      class="flex w-72 items-center gap-2 rounded-lg border border-base-300 bg-white px-3 py-2 text-xs"
    >
      <Search size={14} class="text-muted" aria-hidden="true" />
      <input
        type="search"
        class="w-full bg-transparent outline-none placeholder:text-muted"
        placeholder="Rechercher un nom, un numéro…"
        aria-label="Rechercher un utilisateur"
        bind:value={search}
      />
    </label>
  </div>

  {#if query.isPending}
    <div class="grid place-items-center py-24" role="status" aria-label="Chargement">
      <span class="loading loading-spinner text-primary"></span>
    </div>
  {:else if query.isError}
    <div class="rounded-2xl bg-white p-8 text-center shadow-sm" role="alert">
      <p class="text-sm font-semibold">Impossible de charger les utilisateurs.</p>
      <button
        type="button"
        class="btn mt-4 rounded-lg btn-primary btn-sm"
        onclick={() => query.refetch()}
      >
        Réessayer
      </button>
    </div>
  {:else if visible.length === 0}
    <div class="rounded-2xl bg-white p-12 text-center text-sm text-muted shadow-sm">
      {users.length === 0
        ? "Aucun testeur inscrit pour le moment."
        : "Aucun utilisateur ne correspond à votre recherche."}
    </div>
  {:else}
    <UsersTable
      users={visible}
      ontopup={(user) => (topUpUid = user.uid)}
      onresetpin={(user) => (resetPinUid = user.uid)}
      onblock={(user) => (blockUid = user.uid)}
    />
  {/if}
</div>

{#if topUpUser}
  <TopUpModal user={topUpUser} onclose={() => (topUpUid = null)} />
{/if}
{#if resetPinUser}
  <ResetPinModal user={resetPinUser} onclose={() => (resetPinUid = null)} />
{/if}
{#if blockUser}
  <BlockModal user={blockUser} onclose={() => (blockUid = null)} />
{/if}
