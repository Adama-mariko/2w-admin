import { onAuthStateChanged, signOut, type User } from "firebase/auth"
import { auth } from "#lib/config/firebase"
import type { AdminProfile } from "#lib/types/session"
import type { SessionStatus } from "#lib/utils/route_guard"

/** Prénom affiché : nom du compte, sinon début de l’e-mail. */
export function displayNameOf(user: Pick<User, "displayName" | "email">): string {
  const name = user.displayName?.trim()
  if (name) return name
  const local = (user.email ?? "").split("@")[0]
  return local ? local.charAt(0).toUpperCase() + local.slice(1) : "Administrateur"
}

/**
 * Session de l’admin. Seul un compte avec le rôle `admin` (claim posé par script) est accepté :
 * tout autre compte est déconnecté aussitôt, avec un message.
 */
class AuthStore {
  status = $state<SessionStatus>("loading")
  profile = $state<AdminProfile | null>(null)
  /** Vrai quand un compte sans le rôle admin vient d’être refusé. */
  denied = $state(false)

  private started = false

  /** Met à jour le nom affiché après un changement réussi. */
  setName(name: string) {
    if (this.profile) this.profile = { ...this.profile, name }
  }

  start() {
    if (this.started) return
    this.started = true
    onAuthStateChanged(auth, async (user) => {
      if (!user) {
        this.profile = null
        this.status = "signedOut"
        return
      }
      const token = await user.getIdTokenResult()
      if (token.claims.admin !== true) {
        this.denied = true
        this.profile = null
        this.status = "signedOut"
        await signOut(auth)
        return
      }
      this.denied = false
      this.profile = { uid: user.uid, name: displayNameOf(user), email: user.email ?? "" }
      this.status = "admin"
    })
  }
}

export const session = new AuthStore()
