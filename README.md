# LE BRIEF — application mobile

Application iPhone, iPad et Android de **LE BRIEF**, *le quotidien de l'information énergétique africaine*.
Interface native (React Native), pas une WebView du site.

| | |
|---|---|
| Framework | Expo SDK 58, React Native 0.88, React 19.3, TypeScript 6 |
| Navigation | Expo Router (onglets Accueil, Actualités, Éditions, Marchés, Mon compte) |
| Données | API tRPC publique du site `www.lebrief.energy` (dépôt `LE-BRIEF`), lecture seule |
| Cache / hors ligne | TanStack Query persisté dans AsyncStorage (7 jours) + favoris enregistrés en local |
| Notifications | expo-notifications (APNs / FCM via Expo Push) |
| Build / publication | EAS Build, EAS Submit |

## Démarrer

```bash
npm install
npx expo start          # puis « i » (iOS), « a » (Android) ou « w » (web)
```

Certaines fonctions natives (notifications, lecteur PDF) nécessitent un *development build* :

```bash
npx eas-cli@latest login
npx eas-cli@latest init                       # crée le projet EAS et écrit le projectId
npx eas-cli@latest build --profile development --platform all
```

Vérifications :

```bash
npm run typecheck && npx eslint . && npm test
```

## Configuration

| Variable | Rôle | Défaut |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | URL du site (ex. un déploiement Vercel de preview) | `https://www.lebrief.energy` |
| `EXPO_PUBLIC_PUSH_REGISTRATION` | `on` pour envoyer le jeton push au serveur, une fois l'endpoint créé | désactivé |

Identifiants d'application : `energy.lebrief.app` (iOS et Android). Schéma de lien : `lebrief://`.
Liens universels prévus : `https://www.lebrief.energy/article/:id`, `/magazine/:id`, `/category/:slug`.

## Architecture

```
src/
  app/            écrans (Expo Router) : (tabs)/, article/[id], edition/[date], magazine/, category/[slug], search, bookmarks, settings, notifications
  api/            client tRPC HTTP (superjson), types, hooks React Query
  components/     cartes d'articles, marché, magazine, typographie, états vides / erreurs
  lib/            logique pure testée : articles, éditions, pays, marchés, notifications
  state/          préférences (thème, taille du texte, favoris, alertes) et cache persistant
  theme/          couleurs LE BRIEF (rouge, noir, blanc), typographie, espacements
tests/            tests Vitest (logique et client API)
```

Le site n'est pas modifié. Les formats ont été vérifiés le 25/11/2026 sur l'API de production (193 articles). L'application consomme uniquement les procédures publiques existantes :
`categories.list`, `articles.published|featured|byId|search`, `magazines.list|byId`, `marketPrices.current`,
`events.published`, `newsletter.subscribe`.

Choix assumés, à revoir quand le backend évoluera (voir [docs/BACKEND.md](docs/BACKEND.md)) :

- **Éditions quotidiennes** : la rédaction marque chaque article d'un tag « Édition du 25 novembre 2026 »
  (ou `edition-2026-10-28-…`). L'app regroupe les articles par ce tag, sinon par jour de publication.
  Toute publication depuis l'admin apparaît donc automatiquement dans la bonne édition.
- **Contenu** : le texte des articles est du HTML (paragraphes, intertitres, listes, figures), converti en
  composants natifs (`src/lib/html.ts`). Les images du CMS sont des chemins relatifs, résolus sur le site.
- **Pays** : le site n'a pas de champ pays. Les pays sont détectés dans les tags puis le titre (`src/lib/countries.ts`).
- **Marchés** : seules les valeurs fournies par le site sont affichées, avec source et date. Une valeur figée
  (« Dernier prix connu ») ou vieille de plus de 48 h est marquée « indicative ». Aucun prix n'est simulé.
- **Magazine** : iOS affiche le PDF avec le lecteur natif ; Android utilise le lecteur PDF mobile du site.
  Pour un numéro premium sans accès, le serveur ne fournit que les pages d'aperçu.
- **Comptes et abonnements** : l'API de production renvoie déjà un objet `premiumAccess` (compte, abonnement
  mensuel), mais aucune API de connexion adaptée au mobile n'est documentée. L'écran l'indique honnêtement.
- **« Les plus lus »** : non affiché, le site ne mesure pas encore les lectures.

## Publication

Rien n'est soumis aux stores sans validation explicite du propriétaire. Étapes prévues :
comptes Apple Developer (99 $/an) et Google Play Console (25 $ une fois), `eas build --profile production`,
puis `eas submit`. Voir [docs/BACKEND.md](docs/BACKEND.md) pour les prérequis côté site.
