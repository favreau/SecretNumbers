# Une cellule solaire qui refuse de vieillir (PWA)

Application pédagogique 3D sur la pérovskite (article EPFL).

## Fichiers
- `perovskite-pwa.html` : l'application complète (HTML, CSS, JS, manifest généré à l'exécution).
- `sw.js` : service worker pour le fonctionnement hors ligne.

## Lancer en local
Un service worker ne fonctionne qu'en HTTP(S). Il faut donc servir le dossier :

    python3 -m http.server 8000

Puis ouvrir http://localhost:8000/perovskite-pwa.html

## Mettre en ligne
Déposer les deux fichiers ensemble à la racine d'un hébergement HTTPS (GitHub Pages, Netlify, etc.).
Le fichier `perovskite-pwa.html` doit être renommé `index.html` si tu veux que l'URL de base fonctionne directement.
Pense à changer `CACHE` dans `sw.js` (ex. `perovskite-v2`) à chaque mise à jour pour forcer le rechargement.

## Notes
- Les courbes et le curseur « mois » sont illustratifs, pas des mesures.
- Les polices viennent de Google Fonts (connexion requise au premier chargement).
