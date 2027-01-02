import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '#lib/config/firebase';

/** Envoie le lien de réinitialisation du mot de passe à l’adresse donnée. */
export async function resetPasswordService(email: string) {
	await sendPasswordResetEmail(auth, email.trim());
}
