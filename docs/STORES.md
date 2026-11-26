# Publication sur l'App Store et Google Play

Ce document rassemble tout ce qu'il faut pour publier LE BRIEF sur les deux stores. Les textes sont prêts à copier-coller. Rien n'est envoyé aux stores sans validation explicite.

## 1. Comptes (à ouvrir par EASYOIL FZE)

| Étape | Où | Coût | Délai |
|---|---|---|---|
| Numéro D-U-N-S d'EASYOIL FZE | developer.apple.com/enroll/duns-lookup | Gratuit | Quelques jours à 2 semaines |
| Apple Developer Program, type « Organization » | developer.apple.com/programs/enroll | 99 $ / an | 1 à 3 jours après le D-U-N-S |
| Google Play Console, type « Organisation » | play.google.com/console | 25 $ une fois | 1 à 7 jours (vérification) |

Le compte « Organisation » de Google n'a pas l'obligation de 12 testeurs pendant 14 jours qui s'applique aux comptes personnels.

## 2. Compilation (EAS, offre gratuite)

À lancer depuis le PC, connecté au compte Expo `aronafall2` :

```
npx eas-cli@latest init                          # une seule fois : relie le projet à expo.dev
npx eas-cli@latest build -p android --profile production   # fichier .aab pour Google Play
npx eas-cli@latest build -p ios --profile production       # nécessite le compte Apple
```

L'envoi aux stores (`eas submit`) ne se fera qu'après validation. Côté Google, le profil envoie d'abord en **test interne, en brouillon** : rien n'est public.

## 3. Fiche store (français)

**Nom de l'app** (30 caractères max) : `LE BRIEF – Énergie Afrique`

**Sous-titre Apple** (30 max) : `L'info énergétique africaine`

**Description courte Google** (80 max) :
`Pétrole, gaz, électricité, mines : l'actualité énergétique africaine chaque jour.`

**Description complète** :

> LE BRIEF est le quotidien de l'information énergétique africaine.
>
> Chaque jour, la rédaction décrypte ce qui fait bouger l'énergie sur le continent : pétrole et gaz, électricité, énergies renouvelables, mines et métaux stratégiques, investissements, géopolitique.
>
> DANS L'APPLICATION
> • À la une : les informations essentielles du jour, en un coup d'œil.
> • Tous les articles : le fil complet, du plus récent au plus ancien.
> • L'édition quotidienne et ses archives.
> • Des analyses, portraits et dossiers spéciaux.
> • LE BRIEF Magazine, à feuilleter dans l'application.
> • Des filtres par secteur, région, pays et période.
> • Les favoris, consultables même hors connexion.
> • Une taille de texte réglable et un mode sombre.
> • Le partage en un geste sur WhatsApp, LinkedIn et partout ailleurs.
>
> LE BRIEF couvre l'ensemble du continent africain, du Sénégal au Mozambique, de l'Algérie à l'Afrique du Sud.
>
> Contact rédaction : contact via l'application (WhatsApp ou e-mail).

**Mots-clés Apple** (100 caractères max) :
`énergie,afrique,pétrole,gaz,électricité,mines,actualité,renouvelable,solaire,investissement,presse`

**Catégorie** : Actualités (Apple : News ; Google : Actualités et magazines)

**Classification** : 4+ (Apple) / Tout public (Google, questionnaire IARC : pas de contenu sensible).

**URL d'assistance** : https://www.lebrief.energy
**URL de la politique de confidentialité** : https://www.lebrief.energy/privacy — **à vérifier : cette page doit exister et être publique avant l'envoi.**

## 4. Confidentialité

Ce que l'application fait réellement aujourd'hui :

- Pas de création de compte, pas de connexion.
- Pas de publicité, pas de suivi publicitaire, pas d'outil d'analyse d'audience.
- Favoris, préférences et articles enregistrés restent **sur l'appareil**.
- Adresse e-mail : **uniquement** si le lecteur s'inscrit à la newsletter, envoyée au site lebrief.energy.
- Jeton de notification : obtenu si le lecteur active les notifications ; il n'est envoyé nulle part tant que le site n'a pas l'adresse prévue pour le recevoir (voir `docs/BACKEND.md`).

**Apple, « App Privacy »** :
- Données collectées : *Coordonnées → Adresse e-mail*. Usage : *Fonctionnalité de l'app*. Liée à l'identité : oui. Utilisée pour le suivi : non.
- Aucune autre donnée.

**Google, « Sécurité des données »** :
- Données collectées : *Informations personnelles → Adresse e-mail*, facultative, pour *Fonctionnalité de l'application* (newsletter).
- Données partagées avec des tiers : aucune.
- Chiffrées en transit : oui (HTTPS).
- Suppression sur demande : oui, par e-mail à la rédaction.

## 5. Captures d'écran

Générées dans `/mnt/project-files/lebrief-mobile/stores/` :

| Store | Format | Dossier |
|---|---|---|
| Apple iPhone 6,9" | 1320 × 2868 | `ios-iphone/` |
| Apple iPad 13" | 2064 × 2752 | `ios-ipad/` |
| Google téléphone | 1080 × 1920 | `android-phone/` |
| Google image de présentation | 1024 × 500 | `android-feature.png` |

## 6. Points à régler avant l'envoi

1. **Politique de confidentialité en ligne** (obligatoire pour les deux stores).
2. **Notifications** : sans l'adresse côté site qui enregistre les appareils, aucune alerte ne pourra être envoyée. Soit on l'ajoute au site (avec validation), soit on publie la v1 sans proposer les notifications.
3. **Marchés** : l'onglet reste masqué tant qu'aucun cours sous licence n'est publié, pour ne jamais afficher de prix inventés ni d'écran vide à l'examen.
4. **Abonnement premium** : l'application ne vend rien et ne renvoie vers aucune page de paiement. C'est voulu : Apple impose son propre système de paiement pour vendre un abonnement dans une app iPhone. La vente d'abonnements dans l'app sera une décision à part.
