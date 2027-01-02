<script lang="ts">
  import Sidebar from "#lib/components/layout/Sidebar.svelte"
  import { useMerchantsQuery } from "#lib/hooks/useMerchantsQuery.ts"
  import { countPending } from "#lib/utils/merchants.ts"
  import { session } from "#lib/stores/auth.svelte"
  import type { LayoutProps } from "./$types"

  let { children }: LayoutProps = $props()

  // Pastille « demandes en attente » du menu : partage le cache de la liste des marchands.
  const merchants = useMerchantsQuery()
  const pending = $derived(countPending(merchants.data ?? []))
</script>

{#if session.status === "admin"}
  <div class="flex h-screen overflow-hidden">
    <Sidebar pendingMerchants={pending} />
    <main class="flex min-w-0 flex-1 flex-col overflow-y-auto">
      {@render children()}
    </main>
  </div>
{/if}
