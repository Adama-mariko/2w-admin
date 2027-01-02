// Fil d'Ariane : chaque route l'annonce en exportant `_crumb` depuis son `+page.ts`
// (même principe que jeko-backoffice). Ici il sert au titre de l'onglet du navigateur.

export interface Crumb {
  label: string
  /** Nom d'icône Lucide, réservé à l'affichage futur du fil d'Ariane. */
  icon?: string
}

export interface CrumbContext {
  params: Record<string, string>
}

export type CrumbFn = (context: CrumbContext) => Crumb
