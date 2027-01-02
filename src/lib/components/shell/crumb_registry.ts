import type { Crumb, CrumbFn } from "./crumbs.ts"

// Découvre tous les `_crumb` des `+page.ts`, indexés par l'identifiant de route
// (ex. « /(authenticated_routes)/merchants/[uid] »).
const modules = import.meta.glob<CrumbFn>("/src/routes/**/+page.ts", {
  eager: true,
  import: "_crumb",
})

const registry = new Map<string, CrumbFn>()
for (const [file, crumb] of Object.entries(modules)) {
  if (typeof crumb !== "function") continue
  registry.set(file.replace("/src/routes", "").replace(/\/\+page\.ts$/, "") || "/", crumb)
}

/** Fil d'Ariane de la route courante, ou `null` si elle n'en déclare pas. */
export function crumbFor(routeId: string | null, params: Record<string, string>): Crumb | null {
  if (!routeId) return null
  return registry.get(routeId)?.({ params }) ?? null
}
