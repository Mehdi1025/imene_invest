# reign-invest.com : mise en ligne de la nouvelle version (1er décembre 2026)

Rien n'a été poussé sur GitHub ni déployé sur Vercel. Le code prêt est dans `code/imene_invest-main/`.

## Ce qui change
- `/` : nouvelle page « S'installer à Dubaï » + simulateur (`public/index-installation.html`, images dans `public/installation/`).
- `/immobilier` : nouvelle page immo écrite à la main, même charte (`public/immobilier.html`).
  Elle réutilise la vidéo et les images des zones de `public/assets/`.
- L'ancienne page Framer (`public/index.html`) est déplacée dans `_archive_framer/` (hors de `public/`, donc plus servie).
  L'ancienne adresse `/index.html` redirige vers `/immobilier`.
- `vercel.json` et `next.config.ts` : réécritures `/`, `/immobilier` et `/mentions-legales`, redirection reign-invest.com → www conservée.
- SEO : titres, descriptions, canonical par page, `sitemap.xml` (2 URLs), `structured-data.json`, page 404 en français.
- Testé en local : `npm run build` puis `next start` OK (routes, redirections, 404, données structurées).

## Fichiers modifiés ou ajoutés (par rapport au zip)
Modifiés : `vercel.json`, `next.config.ts`, `app/layout.tsx`, `app/not-found.tsx`, `lib/seo.ts`,
`public/sitemap.xml`, `public/structured-data.json`, `public/site.webmanifest`.
Ajoutés : `public/index-installation.html`, `public/immobilier.html`, `public/mentions-legales.html`, `public/commun/` (style, script et formulaire de devis `devis.js` communs aux pages), `public/installation/` (photos et logos),
`public/assets/videos/video-1e602cf5-poster.jpg`, `_archive_framer/`.
Déplacé : `public/index.html` → `_archive_framer/index.html`.

## ⚠️ Avant la mise en ligne : brancher le formulaire de devis
- Le formulaire est en **mode test** tant que `SCRIPT_URL` est vide dans `public/commun/devis.js` : les demandes ne sont enregistrées nulle part.
- Il faut d'abord suivre `GUIDE_GOOGLE_SHEETS.md` (Imène crée la Sheet et déploie le script), coller l'URL `/exec` dans `devis.js`, puis faire une vraie demande de test.
- ~~Compléter les mentions légales~~ : fait le 1er décembre 2026 (adresse IFZA, licence n° 58697, e-mail de contact).

## Pour mettre en ligne (au choix)
1. **Le plus simple** : il récupère le dossier `code/imene_invest-main/`, le commit sur une branche du dépôt GitHub
   relié à Vercel, vérifie l'aperçu (« Preview ») que Vercel crée automatiquement, puis fusionne dans la branche principale.
2. **Ou** : il ajoute Imène comme membre du dépôt GitHub et de l'équipe Vercel, pour qu'elle puisse déployer elle-même.

## À savoir
- Les scripts `scripts/patch-seo.mjs`, `scripts/fix-framer-title.mjs` et `scripts/post-export.mjs` visent l'ancienne
  page Framer. Ils ne sont pas lancés par `npm run build` et ne servent plus.
- `npm audit` signale des failles corrigées dans des versions plus récentes de Next.js 15 (`npm audit fix`).
  À faire de préférence par la personne qui gère le déploiement, avec un test après mise à jour.

## Mise à jour du 1er décembre 2026 : quartiers et pied de page

- Nouveau dossier `public/quartiers/` : 14 photos des quartiers, à déployer avec le reste.
- Ces photos viennent d'Unsplash (licence Unsplash : usage commercial gratuit, sans crédit obligatoire). Identifiants d'origine sur unsplash.com :
  dubai-marina 1778008452928-8da3c5b9b9cd · downtown-dubai 1739900292622-a7f860175aad · dubai-south 1658153419458-fa8fae53e5b5 · palm-jumeirah 1786991810391-e28ee367c3aa · business-bay 1608991156162-3c55b3cf05d3 · jbr-bluewaters 1721974302781-b9ee43c05552 · jlt 1677942937433-62270f06e480 · dubai-hills 1640877268187-2fa6b2ed7a5f · jvc 1743819464838-ead29229489e · creek-harbour 1706798636338-5d3a527412dc · emaar-beachfront 1667587139742-e671d6cd2039 · mbr-city 1784284311370-120ccaf62d7a · damac-lagoons 1640880997996-c166edb0ba5e · dubai-islands 1683491184388-7e8ebb14ac31
- Pied de page commun aux 3 pages : cartes « Réserver un appel », « WhatsApp », « Instagram » avec icônes.
- Copie des fichiers avant modification : `_archive_framer/versions-precedentes/avant-quartiers-footer/`.

## Mise à jour du 1er décembre 2026 : accueil centré sur la création de société

- L'accueil « / » présente maintenant la création de société à Dubaï, même sans y vivre. L'installation devient le niveau 3.
- Menu des 3 pages : « Ma société à Dubaï » remplace « S'installer à Dubaï ». La page 404 Next.js (`app/not-found.tsx`) et `lib/seo.ts` sont mis à jour.
- Formulaire (`public/commun/devis.js`) : nouvelle question « Tu prévois de vivre à Dubaï ? ». Le script Google (`automatisation/Code.gs`) a une nouvelle colonne « Vivre à Dubaï » : il faut recoller le script et relancer `installer` (voir le guide).
- Copie des fichiers avant modification : `_archive_framer/versions-precedentes/avant-societe/`.
