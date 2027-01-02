<script lang="ts">
  import Sidebar from "#lib/components/layout/Sidebar.svelte"
  import { session } from "#lib/stores/auth.svelte"
  import type { LayoutProps } from "./$types"

  let { children }: LayoutProps = $props()
</script>

{#if session.status === "admin"}
  <div class="flex h-screen overflow-hidden">
    <Sidebar />
    <main class="flex min-w-0 flex-1 flex-col overflow-y-auto">
      {@render children()}
    </main>
  </div>
{/if}
