import { signOut } from 'firebase/auth';
import { auth } from '#lib/config/firebase';

export async function signOutService() {
	await signOut(auth);
}
