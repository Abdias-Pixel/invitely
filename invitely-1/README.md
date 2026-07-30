# Invitely — invitations en ligne personnalisables

Application Next.js (App Router) permettant de créer une invitation en ligne
personnalisée et de la partager via un lien unique, sans inscription côté
destinataire.

## Comment ça marche

- **5 styles d'enveloppe** (`lib/themes.js`), chacun avec sa propre palette
  de couleurs, sa typographie et son sceau : Mariage, Sortie/Date, Entre amis,
  Saint-Valentin, Autre occasion.
- **Parcours créateur** (`/create/[theme]`) : formulaire pour saisir le nom
  du/de la destinataire (ou activer la liste d'invités), le message, une ou
  plusieurs dates/heures proposées, le lieu, un email optionnel de
  notification, et générer deux liens.
- **Parcours destinataire** (`/i/[id]`) : enveloppe cliquable → question
  Oui/Non (le Non fait défiler des réponses différentes à chaque clic) →
  (si liste d'invités) saisie du prénom → choix parmi les créneaux proposés
  → écran de confirmation récapitulatif. La réponse est envoyée au serveur.
- **Deux liens générés par invitation :**
  - le **lien destinataire** (`/i/[id]`) à partager ;
  - le **lien de suivi** (`/manage/[id]?key=...`), privé, réservé au
    créateur : il y voit en direct qui a répondu, avec le nom et le
    créneau choisi par chacun (mode liste d'invités pour Mariage et Entre
    amis), ou la carte finale validée par le destinataire (autres thèmes).
    La page se rafraîchit automatiquement toutes les 6 secondes.
- **Notification par email (optionnelle)** : si le créateur renseigne son
  email et que la variable d'environnement `RESEND_API_KEY` est configurée
  sur Vercel, un email est envoyé à chaque nouvelle réponse (voir plus bas).
- **Stockage.** Les invitations et les réponses sont conservées côté serveur
  (voir "Déploiement" ci-dessous pour activer une base persistante).

## Développement local

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000

## Déploiement sur Vercel

1. Pousse ce dossier sur un dépôt GitHub (ou GitLab/Bitbucket).
2. Sur [vercel.com](https://vercel.com), clique sur **Add New → Project**,
   importe le dépôt, puis **Deploy** une première fois.
3. **Indispensable pour que les réponses persistent : ajoute une base Redis.**
   Sans base connectée, l'app fonctionne (en mémoire) mais peut perdre les
   réponses entre deux requêtes serverless — à éviter en production.
   - Dans le dashboard du projet Vercel → onglet **Storage** → **Create
     Database** → choisis **Redis** (intégration Upstash, dans Marketplace).
   - Connecte cette base à ton projet : Vercel ajoute automatiquement les
     variables d'environnement `KV_REST_API_URL` et `KV_REST_API_TOKEN`.
   - Redéploie le projet (Vercel le fait généralement tout seul après la
     connexion, sinon : onglet **Deployments** → **Redeploy**).
4. **Notification email (optionnel) :** crée un compte sur
   [resend.com](https://resend.com), récupère une clé API, puis dans
   Vercel → **Settings → Environment Variables**, ajoute `RESEND_API_KEY`.
   Sans cette clé, tout fonctionne normalement — simplement pas d'email
   envoyé (le créateur garde quand même le suivi via son lien de gestion).

Ou en une commande, avec la CLI Vercel (après avoir connecté Storage depuis
le dashboard) :

```bash
npm i -g vercel
vercel
```

## Limites actuelles (MVP) et pistes d'évolution

- Pas de génération de QR code ni de protection par mot de passe/prénom sur
  le lien destinataire — facile à ajouter dans
  `app/create/[theme]/page.js`.
- Le lien de gestion (`/manage/[id]?key=...`) est la seule protection du
  suivi créateur : quiconque possède ce lien peut voir les réponses. Ne le
  partage pas.
- Pour ajouter un nouveau style d'enveloppe : dupliquer une entrée dans
  `lib/themes.js` (couleurs, police, sceau, textes par défaut) — il apparaît
  automatiquement sur la page d'accueil.
