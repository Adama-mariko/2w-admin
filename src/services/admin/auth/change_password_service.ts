import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from "firebase/auth"
import { auth } from "#lib/config/firebase.ts"

/** Change le mot de passe de l'admin connecté, après avoir vérifié l'actuel. */
export async function changePasswordService(current: string, next: string) {
  const user = auth.currentUser
  if (!user?.email) throw { code: "auth/requires-recent-login" }
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, current))
  await updatePassword(user, next)
}
