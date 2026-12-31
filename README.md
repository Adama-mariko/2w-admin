# 2W Admin

Tableau de bord web 2W, le paiement par QR code de World-Wallet (V1, paiements simulés).

Le projet compte trois dépôts :

| Dépôt | Rôle |
| --- | --- |
| **2w-api** | Cloud Functions Firebase (TypeScript), règles Firestore et Storage |
| **2w-app** | Application Android Flutter, côté client et marchand |
| **2w-admin** | Tableau de bord web SvelteKit pour World-Wallet |

Tableau de bord web de World-Wallet, en SvelteKit : utilisateurs (créditer, réinitialiser le PIN, bloquer), validation des marchands, transactions, recharges, plafonds. Publié sur Firebase Hosting.


## Lancer

Node.js 22 ou plus.

```bash
npm install
npm run dev
npm run build
```

Les écrans suivent la maquette `2W_Admin_Web_Maquette_V1.pdf`.
