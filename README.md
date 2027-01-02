# 2W Admin

Tableau de bord web 2W, le paiement par QR code de World-Wallet (V1, paiements simulés).

Le projet compte trois dépôts :

| Dépôt        | Rôle                                                               |
| ------------ | ------------------------------------------------------------------ |
| **2w-api**   | Cloud Functions Firebase (TypeScript), règles Firestore et Storage |
| **2w-app**   | Application Android Flutter, côté client et marchand               |
| **2w-admin** | Tableau de bord web SvelteKit pour World-Wallet                    |

Tableau de bord web de World-Wallet, en SvelteKit : utilisateurs (créditer, réinitialiser le PIN, bloquer), validation des marchands, transactions, recharges, plafonds. Publié sur Firebase Hosting.

## Lancer

Node.js 22 ou plus.

```bash
npm install
npm run dev:local   # contre les émulateurs de 2w-api (voir ci-dessous)
npm run dev         # contre un vrai projet Firebase (copier .env.example en .env.local)
npm run check       # types
npm test            # tests
npm run build       # site statique dans build/
```

### Essayer en local

1. Dans `2w-api` : `firebase emulators:start`.
2. Créer un compte admin dans l'émulateur, puis lui donner le rôle `admin` :

```bash
curl -X POST "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@2w.test","password":"Admin2W-test1","displayName":"Charles","returnSecureToken":true}'

cd ../2w-api/functions
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 \
  GCLOUD_PROJECT=demo-2w node scripts/admin_tools.mjs grant-admin admin@2w.test
```

3. `npm run dev:local`, puis http://localhost:5173 (données en mémoire : elles disparaissent à l'arrêt des émulateurs).

## Organisation

- `src/routes/` : pages. Tout ce qui est sous `(authenticated_routes)` exige le rôle `admin`.
- `src/lib/` (alias `#lib`) : composants, stores, configuration, utilitaires, types.
- `src/services/admin/<domaine>/<action>_service.ts` (alias `#services`) : un fichier par appel à Firebase ou à `2w-api`.
- Un compte sans le rôle `admin` est déconnecté aussitôt. L'admin ne modifie jamais Firestore directement : il appelle les fonctions de `2w-api`.

Les écrans suivent la maquette `2W_Admin_Web_Maquette_V1.pdf`.
