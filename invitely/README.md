# Invitely — invitations en ligne personnalisables

Application Next.js (App Router) permettant de créer une invitation en ligne
personnalisée et de la partager via un lien unique, sans inscription côté
destinataire.

## Comment ça marche

- **Aucune base de données.** L'invitation entière (destinataire, message,
  dates proposées, lieu, thème...) est encodée dans le lien lui-même
  (paramètre `?d=`). Le lien EST la donnée : pas de compte, pas de backend
  à héberger pour le MVP.
- **5 styles d'enveloppe** (`lib/themes.js`), chacun avec sa propre palette
  de couleurs, sa typographie et son sceau : Mariage, Sortie/Date, Entre amis,
  Saint-Valentin, Autre occasion.
- **Parcours créateur** (`/create/[theme]`) : formulaire pour saisir le nom
  du/de la destinataire, le message, une ou plusieurs dates/heures proposées,
  le lieu, et générer le lien.
- **Parcours destinataire** (`/i?d=...`) : enveloppe cliquable → question
  Oui/Non (le Non fait défiler des réponses différentes à chaque clic) →
  choix parmi les créneaux proposés → écran de confirmation récapitulatif.

## Développement local

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000

## Déploiement sur Vercel

1. Pousse ce dossier sur un dépôt GitHub (ou GitLab/Bitbucket).
2. Sur [vercel.com](https://vercel.com), clique sur **Add New → Project**,
   importe le dépôt.
3. Vercel détecte automatiquement Next.js — aucune configuration
   supplémentaire n'est nécessaire (pas de variables d'environnement pour ce
   MVP).
4. Clique sur **Deploy**. L'app est en ligne en quelques minutes.

Ou en une commande, avec la CLI Vercel :

```bash
npm i -g vercel
vercel
```

## Limites actuelles (MVP) et pistes d'évolution

- Le créateur ne voit pas si/quand le destinataire a répondu (pas de
  persistance). Pour l'ajouter : brancher **Vercel KV** ou **Vercel Postgres**
  pour stocker les réponses et afficher un tableau de bord créateur.
- Pas de génération de QR code ni de protection par mot de passe/prénom —
  facile à ajouter sur l'écran de génération du lien (`app/create/[theme]/page.js`).
- Pour ajouter un nouveau style d'enveloppe : dupliquer une entrée dans
  `lib/themes.js` (couleurs, police, sceau, textes par défaut) — il apparaît
  automatiquement sur la page d'accueil.
