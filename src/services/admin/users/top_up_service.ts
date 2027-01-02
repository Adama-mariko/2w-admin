import { httpsCallable } from 'firebase/functions';
import { functions } from '#lib/config/firebase';

export interface TopUpResult {
	amount: number;
	newBalance: number;
	replayed: boolean;
}

/** Crédite le solde fictif d’un testeur. La clé d’idempotence évite un double crédit. */
export async function topUpService(params: {
	userUid: string;
	amount: number;
	idempotencyKey: string;
}): Promise<TopUpResult> {
	const call = httpsCallable<typeof params, TopUpResult>(functions, 'topUp');
	return (await call(params)).data;
}
