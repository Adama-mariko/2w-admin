/** Réponse de la fonction `getLimits` de 2w-api : plafonds en FCFA appliqués à tous les testeurs. */
export interface Limits {
  /** Montant maximum d'un paiement. */
  maxPerPayment: number
  /** Total maximum des paiements d'un testeur sur un mois calendaire. */
  maxPerMonth: number
}
