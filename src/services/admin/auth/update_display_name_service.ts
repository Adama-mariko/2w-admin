import { updateProfile } from "firebase/auth"
import { auth } from "#lib/config/firebase.ts"

/** Met à jour le nom affiché de l'admin connecté (compte Firebase Auth). */
export async function updateDisplayNameService(name: string) {
  const user = auth.currentUser
  if (!user) throw { code: "auth/requires-recent-login" }
  await updateProfile(user, { displayName: name.trim() })
}
