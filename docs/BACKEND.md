# Évolutions proposées pour le site LE BRIEF (dépôt `LE-BRIEF`)

Aucune de ces évolutions n'est déployée. Chacune doit être développée sur une branche, testée sur un
déploiement Vercel de preview, puis validée par LE BRIEF avant la production.

## 0. Le code de production n'est pas sur GitHub (à clarifier en premier)
L'API en production renvoie des champs absents des deux branches du dépôt `LE-BRIEF` (`isPremium`, `lockedContent`,
`premiumAccess` avec abonnement mensuel, `hasVideo`, `videoUrl`, rubriques `mines` et `analyses`). Le site déployé
provient donc d'une autre source (probablement la plateforme Manus). Toute évolution backend doit partir de ce code-là,
sinon un déploiement depuis GitHub ferait disparaître ces fonctions.

## 1. API mobile paginée (prioritaire)
`articles.published` renvoie **tous** les articles (193, environ 410 Ko, sans le texte intégral). Avec la croissance du site,
l'application téléchargera de plus en plus de données. Proposition : `GET /api/mobile/articles?cursor=&limit=20&category=&country=`
renvoyant des résumés (sans `content*`), et `articles.byId` pour le texte intégral.

## 2. Liens universels
Servir `/.well-known/apple-app-site-association` (Team ID Apple + `energy.lebrief.app`) et
`/.well-known/assetlinks.json` (empreinte SHA-256 de la clé de signature Android, fournie par EAS).
Ajouter les deux chemins aux `rewrites` de `vercel.json` **avant** la règle catch-all.

## 3. Notifications push
- Table `pushDevices` (token, plateforme, sujets, pays, secteurs, dates).
- `POST /api/mobile/push-tokens` (public, limité en débit) ; l'app l'appelle si `EXPO_PUBLIC_PUSH_REGISTRATION=on`.
- Onglet admin « Notifications » : rédiger une alerte (titre, texte, article lié, sujet, pays), aperçu, envoi via
  l'API Expo Push (gratuite), historique. Option : envoi automatique d'une Breaking News à la publication d'un article « featured ».
- Données à joindre au message : `{ "articleId": 123 }`, `{ "magazineId": 71 }` ou `{ "edition": "2026-11-25" }`.

## 4. Comptes lecteurs et abonnements
La production semble déjà gérer des comptes lecteurs et un abonnement mensuel (2 500 FCFA d'après `premiumAccess`),
via des cookies. Pour le mobile il faut : connexion, inscription et réinitialisation exposées en API, et des jetons
de session passés dans l'en-tête `Authorization` (les cookies web sont peu fiables dans une app native).
**Décision requise** : les stores imposent leurs règles pour la vente de contenu numérique dans l'app
(achat intégré Apple/Google, ou statut d'« app de lecture » sans bouton d'achat). Le paiement Wave actuel du magazine
ne peut pas être proposé tel quel dans l'application iOS.

## 5. Champs éditoriaux
Ajouter `country` (code ISO), `subtitle` et `isBreaking` aux articles ; une table `editions` si la
rédaction souhaite composer les éditions à la main. Créer les rubriques manquantes demandées :
Mining, Infrastructure, Markets, Interviews, Special Reports.

## 6. Données de marché sous licence
`marketPrices.current` renvoie aujourd'hui une liste vide en production. Le code GitHub prévoyait Yahoo Finance,
dont les conditions n'autorisent pas un usage commercial. Pour Brent, WTI, gaz naturel, or, cuivre, nickel, cobalt, lithium avec historique,
il faut un fournisseur sous licence (abonnement payant, à choisir par LE BRIEF). L'intégration se fera côté serveur
pour ne jamais exposer la clé d'API dans l'application.
