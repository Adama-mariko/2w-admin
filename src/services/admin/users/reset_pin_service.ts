import { httpsCallable } from 'firebase/functions';
import { functions } from '#lib/config/firebase';

/** Remet un PIN temporaire (affiché une seule fois) ; le testeur devra en choisir un nouveau. */
export async function resetPinService(userUid: string): Promise<{ temporaryPin: string }> {
	const call = httpsCallable<{ userUid: string }, { temporaryPin: string }>(functions, 'resetPin');
	return (await call({ userUid })).data;
}
