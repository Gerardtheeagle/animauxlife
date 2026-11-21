# AnimauxLife

Application web immersive dédiée à la découverte de la faune sauvage.
React 18 · Vite · TypeScript · Tailwind CSS · Framer Motion · React Three Fiber · Lucide.

## Démarrage

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # vérification TypeScript + build de production
npm run preview
```

Node.js 18 ou supérieur recommandé.

## Structure

```
src/
├─ App.tsx                    # Assemblage, transitions de pages, navigation
├─ types.ts
├─ data/
│  ├─ species.ts              # Catalogue (8 fiches) + recherche
│  ├─ status.ts               # Statuts UICN (couleurs, libellés)
│  └─ pricing.ts              # Tarifs par devise (EUR, USD, XOF, XAF) + formatage
└─ components/
   ├─ Header.tsx  Hero.tsx  SearchBar.tsx
   ├─ SpeciesGrid.tsx  SpeciesCard.tsx  SpeciesDetail.tsx
   ├─ Conservation.tsx  Premium.tsx  PaymentModal.tsx
   ├─ Contact.tsx  Footer.tsx
   ├─ three/ParticlesBackground.tsx   # poussière lumineuse 3D + parallaxe souris
   ├─ three/SpeciesOrb.tsx            # orbe 3D de la fiche espèce
   └─ ui/ (Logo, MagneticButton, Reveal, CountUp, Field, SpeciesImage)
```

## Personnalisation

- **Espèces et photos** : éditez `src/data/species.ts`. Les images pointent vers Wikimedia Commons ;
  si une image ne charge pas, un visuel de repli (dégradé + emoji) s'affiche. Pour vos propres photos,
  déposez-les dans `public/images/` et utilisez `image: '/images/lion.jpg'`.
- **Prix et devises** : `src/data/pricing.ts`. Les montants FCFA sont arrondis à la centaine
  (parité fixe 1 € = 655,957 FCFA).
- **Couleurs** : `tailwind.config.js` (`forest`, `mineral`, `gold`, `aqua`).

## Paiement : mode démonstration

Le module de paiement (Carte Visa/Mastercard, PayPal, Wave, Orange Money) est une **simulation** :
validation des champs (algorithme de Luhn, date d'expiration, CVC), puis écran de succès.
Aucune donnée n'est envoyée ni stockée. Pour accepter de vrais paiements, ne manipulez jamais les
numéros de carte vous-même : utilisez les composants hébergés d'un prestataire
(par ex. Stripe Elements ou PayPal Checkout pour les cartes et PayPal ; CinetPay, PayDunya,
Wave Checkout ou Orange Money Web Payment pour le mobile money en zone FCFA) et confirmez le paiement côté serveur.

Carte de test pour la démo : `4242 4242 4242 4242`, date future, CVC à 3 chiffres.

## Accessibilité & performance

- `prefers-reduced-motion` respecté (le fond 3D est désactivé).
- Navigation clavier sur les cartes, la recherche (flèches / Entrée / Échap) et la modale (Échap).
- Three.js est chargé à la demande (code splitting) et le nombre de particules s'adapte au mobile.
