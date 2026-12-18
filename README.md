# AnimauxLife

Application web immersive dédiée à la découverte de la faune sauvage.
React 18 · Vite · TypeScript · Tailwind CSS · Framer Motion · React Three Fiber · Lucide.

## Démarrage

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # vérification TypeScript du frontend
npm run build      # build de production
npm run preview
```

Node.js 20 ou supérieur recommandé.

## Structure

```text
api/
├─ payments.js                 # Création de paiement côté serveur
├─ payment-status.js           # Vérification du statut auprès de GeniusPay
├─ webhooks/geniuspay.js       # Webhook signé + déclenchement de l'e-mail
serverless/lib/               # Validation GeniusPay et livraison e-mail

src/
├─ App.tsx
├─ components/                 # Sections du site et interface de paiement
├─ data/                       # Catalogue des espèces et tarifs
├─ pages/DownloadPage.tsx      # Vérification serveur avant affichage des liens
└─ services/paymentService.ts  # Communication frontend avec les fonctions API
```

## Configurer le paiement GeniusPay sur Vercel

Dans **Vercel → Project → Settings → Environment Variables**, ajoute les variables suivantes pour Production (et Preview si tu y testes les paiements) :

| Variable | Rôle |
|---|---|
| `GENIUSPAY_API_KEY` | Clé publique `pk_live_...` |
| `GENIUSPAY_API_SECRET` | Clé secrète `sk_live_...` — serveur uniquement |
| `GENIUSPAY_WEBHOOK_SECRET` | Secret du webhook `whsec_...` |
| `SITE_URL` | URL publique exacte du site, sans slash final |
| `EMAILJS_SERVICE_ID` | Service EmailJS utilisé pour les confirmations |
| `EMAILJS_TEMPLATE_ID_PAYMENT` | Modèle EmailJS de confirmation d'achat |
| `EMAILJS_PUBLIC_KEY` | Clé publique EmailJS |

Le modèle EmailJS de paiement doit au minimum utiliser les variables `to_email`, `plan_label`, `download_url`, `pdf_1_url`, `pdf_1_label`, `pdf_2_url`, `pdf_2_label` et `payment_reference`. Le destinataire doit être lié à `to_email`.

Ne mets jamais `GENIUSPAY_API_SECRET` ou `GENIUSPAY_WEBHOOK_SECRET` dans une variable `VITE_` : elles ne doivent jamais être intégrées au JavaScript du navigateur.

### Déclarer le webhook dans GeniusPay

Dans le tableau de bord GeniusPay, section **Paramètres → Webhooks**, configure l'URL :

```text
https://animauxlife.vercel.app/api/webhooks/geniuspay
```

Active au minimum l'événement `payment.success`. Copie le secret webhook fourni par GeniusPay dans `GENIUSPAY_WEBHOOK_SECRET` sur Vercel. Si ton domaine Vercel est différent, remplace-le par ton domaine de production.

Le serveur vérifie la signature HMAC-SHA256, l'horodatage, puis relit la transaction auprès de l'API GeniusPay avec les clés marchandes avant de déclencher la livraison.

### Anti-doublon des e-mails (recommandé)

Pour empêcher deux notifications identiques de déclencher deux e-mails, crée une base Redis REST Upstash puis ajoute :

- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

Sans ces deux variables, le paiement et l'envoi restent fonctionnels, mais la déduplication persistante entre plusieurs instances serverless n'est pas garantie.

### Devises et moyens de paiement

- Carte bancaire : EUR, USD ou XOF (à tester dans l'environnement GeniusPay du compte marchand).
- Wave et Orange Money : XOF uniquement dans cette intégration. La devise XOF est sélectionnée par défaut pour éviter de lancer Wave avec un tarif affiché en euros.
- XAF est laissé visible dans le sélecteur historique, mais l'API bloque le paiement dans cette devise tant que le compte GeniusPay ne confirme pas sa prise en charge pour cet endpoint.

Les montants sont recalculés côté serveur depuis la grille `PLAN_PRICES` de `serverless/lib/geniuspay.js`. Si tu modifies les tarifs, synchronise ce tableau avec `src/data/pricing.ts`.

## Vérifier le parcours en production

1. Déploie le projet sur Vercel avec les variables d'environnement ci-dessus.
2. Vérifie que le webhook est configuré sur le bon environnement GeniusPay (Live).
3. Effectue un achat réel de faible montant.
4. Dans les journaux Vercel, vérifie la fonction `api/webhooks/geniuspay` et l'appel `api/payment-status`.
5. Vérifie que la transaction GeniusPay passe à `completed` et que le mail arrive dans la boîte du client (y compris les courriers indésirables).

Les URL de succès et d'échec de GeniusPay reviennent toutes deux vers `/telechargement` : cette page interroge la transaction et affiche le véritable statut, au lieu de supposer qu'un retour navigateur signifie un paiement réussi ou de renvoyer automatiquement vers Premium. Elle n'affiche plus « Paiement confirmé » sur la seule base des paramètres d'URL : elle vérifie la référence auprès du serveur. Les liens PDF sont toujours des fichiers statiques de `public/pdf` ; ils restent donc accessibles à toute personne qui connaît leur URL directe. Pour une protection stricte des fichiers, il faudra les déplacer vers un stockage privé et servir des liens temporaires signés.

## Personnalisation

- **Espèces et photos** : édite `src/data/species.ts`.
- **Prix et devises** : édite `src/data/pricing.ts` et conserve la copie serveur synchronisée dans `serverless/lib/geniuspay.js`.
- **Couleurs** : `tailwind.config.js` (`forest`, `mineral`, `gold`, `aqua`).
