export type SessionStatus = 'loading' | 'signedOut' | 'admin';

/**
 * Garde de routes : où faut-il aller ? `null` = rester sur la page.
 * - session en cours de lecture : on attend ;
 * - pas connecté : tout renvoie à /login ;
 * - admin : /login et / renvoient au tableau de bord.
 */
export function decideRoute(status: SessionStatus, pathname: string): string | null {
	if (status === 'loading') return null;
	const onLogin = pathname === '/login' || pathname.startsWith('/login/');
	if (status === 'signedOut') return onLogin ? null : '/login';
	return onLogin || pathname === '/' ? '/dashboard' : null;
}
