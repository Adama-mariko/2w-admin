export type UserStatus = 'active' | 'blocked' | 'not_funded';

export interface UserRow {
	uid: string;
	name: string;
	phone: string;
	userCode: string;
	balance: number;
	blocked: boolean;
	status: UserStatus;
	/** Nom de la boutique quand l’utilisateur est aussi un marchand validé. */
	shopName: string | null;
	createdAt: number;
}

export type UserFilter = 'all' | 'active' | 'not_funded' | 'blocked';
