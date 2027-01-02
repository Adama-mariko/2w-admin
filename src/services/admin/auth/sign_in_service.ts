import {
  browserLocalPersistence,
  browserSessionPersistence,
  setPersistence,
  signInWithEmailAndPassword,
} from "firebase/auth"
import { auth } from "#lib/config/firebase"

/** Connexion e-mail + mot de passe. « Rester connecté » garde la session après la fermeture du navigateur. */
export async function signInService(email: string, password: string, stayConnected: boolean) {
  await setPersistence(auth, stayConnected ? browserLocalPersistence : browserSessionPersistence)
  await signInWithEmailAndPassword(auth, email.trim(), password)
}
