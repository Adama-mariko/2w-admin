/** Réglages lus dans les variables `VITE_*` (voir `.env.example`). Jamais de secret ici. */
export const env = {
	apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? '',
	authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
	projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '',
	appId: import.meta.env.VITE_FIREBASE_APP_ID ?? '',
	functionsRegion: import.meta.env.VITE_FUNCTIONS_REGION ?? 'europe-west1',
	/** Vrai avec `npm run dev:local` : l'admin parle aux émulateurs de `2w-api`. */
	useEmulators: import.meta.env.VITE_USE_EMULATORS === 'true'
};

export const appVersion = 'v1.0.0';
