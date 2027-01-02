export const MIN_PASSWORD_LENGTH = 8

export interface PasswordForm {
  current: string
  next: string
  confirm: string
}

/** Message d'erreur à afficher, ou null si le formulaire est valide. */
export function passwordFormError(form: PasswordForm): string | null {
  if (!form.current) return "Saisissez votre mot de passe actuel."
  if (form.next.length < MIN_PASSWORD_LENGTH || !/\d/.test(form.next)) {
    return "Le nouveau mot de passe doit avoir 8 caractères minimum, avec au moins un chiffre."
  }
  if (form.next === form.current) return "Le nouveau mot de passe doit être différent de l’actuel."
  if (form.next !== form.confirm)
    return "La confirmation ne correspond pas au nouveau mot de passe."
  return null
}
