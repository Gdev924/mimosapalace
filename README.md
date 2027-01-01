# Hôtel Mimosa Palace — Annaba

Site vitrine multilingue (FR / AR / EN) de l'hôtel Mimosa Palace, Boulevard Sidi Achour, Annaba 23000, Algérie.

## Structure

```
public/
  index.html        Page unique (toutes les sections)
  css/styles.css    Design (encre végétale, ivoire, or mimosa)
  js/config.js      Coordonnées de l'hôtel (WhatsApp, téléphones, e-mail, Maps)
  js/i18n.js        Traductions FR / AR / EN
  js/main.js        Langue, menu mobile, galerie (lightbox), formulaire de réservation
  img/              Photos et logo
  fonts/            Polices auto-hébergées (Cormorant Garamond, Jost, Amiri, Noto Kufi Arabic)
wrangler.jsonc      Configuration Cloudflare Workers (assets statiques)
```

## Lancer en local

Le site est 100 % statique : n'importe quel serveur de fichiers convient.

```bash
cd public
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

## Modifier les informations

- **Téléphones / WhatsApp / e-mail / lien Maps** : `public/js/config.js`
  - `whatsapp` : numéro au format international sans « + » (ex. `213781551537`).
  - `email` : dès qu'une adresse est renseignée, le bouton « Envoyer par e-mail » apparaît dans le formulaire.
- **Textes et traductions** : `public/js/i18n.js` (clés `data-i18n` de `index.html`).
- **Photos** : remplacer les fichiers de `public/img/` en gardant les mêmes noms (ou adapter `index.html`).

## Déploiement

- **Cloudflare Workers** (configuration fournie) : publier depuis l'espace de travail Freecode, ou `npx wrangler deploy`.
- **GitHub Pages** : pousser le contenu du dossier `public/` sur une branche `gh-pages` (ou activer Pages sur `/public`).
- **Netlify / Vercel** : glisser-déposer le dossier `public/` ou connecter le dépôt avec `public` comme dossier de sortie.

## Points à compléter

- Adresse e-mail de réservation (`public/js/config.js`).
- Logo vectoriel / haute résolution (le logo actuel est une image 103×131 px ; le logo affiché est reconstruit en typographie + SVG).
- Photos haute résolution des chambres, du restaurant et de la piscine (certaines images actuelles sont petites).
- Confirmer le nom exact (« Mimosa » sur le site et les photos, « Memosa » sur le logo fourni) et le nombre d'étoiles (3 selon le client, 4 sur le logo).
