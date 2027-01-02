<script lang="ts">
  import "../app.css"
  import { QueryClient, QueryClientProvider } from "@tanstack/svelte-query"
  import { goto } from "$app/navigation"
  import { page } from "$app/state"
  import { firebaseConfigured } from "#lib/config/env"
  import { session } from "#lib/stores/auth.svelte"
  import { decideRoute } from "#lib/utils/route_guard"
  import type { LayoutProps } from "./$types"

  let { children }: LayoutProps = $props()

  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 15_000, retry: 1, refetchOnWindowFocus: true } },
  })

  if (firebaseConfigured) session.start()

  // Garde de routes : pas connecté → /login ; admin sur /login → tableau de bord.
  $effect(() => {
    if (!firebaseConfigured) return
    const target = decideRoute(session.status, page.url.pathname)
    if (target) void goto(target, { replace: true })
  })
</script>

<svelte:head>
  <title>2W Admin</title>
  <link rel="icon" href="/favicon.svg" />
</svelte:head>

<QueryClientProvider client={queryClient}>
  {#if !firebaseConfigured}
    <div class="grid min-h-screen place-items-center p-6">
      <div class="max-w-md rounded-2xl bg-white p-6 shadow-sm" role="alert">
        <h1 class="text-lg font-bold">Configuration Firebase absente</h1>
        <p class="mt-2 text-sm text-muted">
          Lancez <code class="font-semibold">npm run dev:local</code> (émulateurs de 2w-api) ou
          créez
          <code class="font-semibold">.env.local</code> à partir de
          <code class="font-semibold">.env.example</code>.
        </p>
      </div>
    </div>
  {:else if session.status === "loading"}
    <div class="grid min-h-screen place-items-center" aria-busy="true">
      <span class="loading loading-lg loading-spinner text-primary"></span>
    </div>
  {:else}
    {@render children()}
  {/if}
</QueryClientProvider>
