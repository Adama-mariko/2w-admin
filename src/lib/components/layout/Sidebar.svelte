<script lang="ts">
  import { page } from "$app/state"
  import { goto } from "$app/navigation"
  import {
    ArrowLeftRight,
    LayoutDashboard,
    LogOut,
    Plus,
    Scale,
    Settings,
    Store,
    Users,
  } from "@lucide/svelte"
  import { session } from "#lib/stores/auth.svelte"
  import { initialsOf } from "#lib/utils/format"
  import { signOutService } from "#services/admin/auth/sign_out_service"
  import BrandLogo from "./BrandLogo.svelte"

  let { pendingMerchants = 0 }: { pendingMerchants?: number } = $props()

  const main = [
    { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
    { href: "/users", label: "Utilisateurs", icon: Users },
    { href: "/merchants", label: "Marchands", icon: Store },
    { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
    { href: "/topups", label: "Recharges", icon: Plus },
  ]
  const settings = [
    { href: "/limits", label: "Plafonds", icon: Scale },
    { href: "/settings", label: "Paramètres", icon: Settings },
  ]

  const isActive = (href: string) =>
    page.url.pathname === href || page.url.pathname.startsWith(`${href}/`)

  async function logout() {
    await signOutService()
    await goto("/login")
  }
</script>

{#snippet item(entry: (typeof main)[number], badge = 0)}
  <a
    href={entry.href}
    aria-current={isActive(entry.href) ? "page" : undefined}
    class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors {isActive(
      entry.href,
    )
      ? 'bg-primary text-white'
      : 'text-white/70 hover:bg-white/10 hover:text-white'}"
  >
    <entry.icon size={18} aria-hidden="true" />
    <span class="flex-1">{entry.label}</span>
    {#if badge > 0}
      <span
        class="grid min-w-5 place-items-center rounded-full bg-white px-1.5 text-xs font-bold text-primary"
        aria-label="{badge} en attente"
      >
        {badge}
      </span>
    {/if}
  </a>
{/snippet}

<aside class="flex h-full w-64 shrink-0 flex-col bg-ink p-4 text-white">
  <div class="flex items-center gap-3 px-2 pt-1 pb-6">
    <BrandLogo size={40} />
    <div>
      <p class="text-sm leading-tight font-bold">2W Admin</p>
      <p class="text-xs text-white/50">World-Wallet · Lomé</p>
    </div>
  </div>

  <nav class="flex flex-col gap-1" aria-label="Navigation principale">
    {#each main as entry (entry.href)}
      {@render item(entry, entry.href === "/merchants" ? pendingMerchants : 0)}
    {/each}
    {#each settings as entry (entry.href)}
      {@render item(entry)}
    {/each}
  </nav>

  <div class="mt-auto flex items-center gap-3 border-t border-white/10 px-2 pt-4">
    <div
      class="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold"
      aria-hidden="true"
    >
      {initialsOf(session.profile?.name ?? "")[0]}
    </div>
    <div class="min-w-0 flex-1">
      <p class="truncate text-sm font-semibold">{session.profile?.name}</p>
      <p class="text-xs text-primary">Administrateur</p>
    </div>
    <button
      type="button"
      class="btn btn-square btn-ghost text-white/70 btn-sm hover:text-white"
      onclick={logout}
      aria-label="Se déconnecter"
      title="Se déconnecter"
    >
      <LogOut size={18} aria-hidden="true" />
    </button>
  </div>
</aside>
