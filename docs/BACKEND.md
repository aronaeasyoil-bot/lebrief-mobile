# Évolutions proposées pour le site LE BRIEF (dépôt `LE-BRIEF`)

Aucune de ces évolutions n'est déployée. Chacune doit être développée sur une branche, testée sur un
déploiement Vercel de preview, puis validée par LE BRIEF avant la production.

## 1. API mobile paginée (prioritaire)
`articles.published` renvoie **tous** les articles avec leur contenu complet. Avec la croissance du site,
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
Aujourd'hui seul l'admin peut se connecter. À concevoir : inscription / connexion e-mail + mot de passe (hash Argon2),
réinitialisation par e-mail, jetons de session adaptés au mobile (en-tête `Authorization`, pas seulement cookie).
**Décision requise** : les stores imposent leurs règles pour la vente de contenu numérique dans l'app
(achat intégré Apple/Google, ou statut d'« app de lecture » sans bouton d'achat). Le paiement Wave actuel du magazine
ne peut pas être proposé tel quel dans l'application iOS.

## 5. Champs éditoriaux
Ajouter `country` (code ISO), `subtitle`, `isPremium` et `isBreaking` aux articles ; une table `editions` si la
rédaction souhaite composer les éditions à la main. Créer les rubriques manquantes demandées :
Mining, Infrastructure, Markets, Interviews, Special Reports.

## 6. Données de marché sous licence
Le site récupère aujourd'hui des cours depuis Yahoo Finance, dont les conditions n'autorisent pas un usage commercial,
et certaines valeurs sont figées. Pour Brent, WTI, gaz naturel, or, cuivre, nickel, cobalt, lithium avec historique,
il faut un fournisseur sous licence (abonnement payant, à choisir par LE BRIEF). L'intégration se fera côté serveur
pour ne jamais exposer la clé d'API dans l'application.
