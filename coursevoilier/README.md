# Course de voiliers 3D — application web progressive (PWA)

Un seul dossier statique, sans compilation.

## Fichiers
- `index.html` : le jeu complet (même code que la version publiée), plus les liens PWA et l'enregistrement du service worker.
- `manifest.webmanifest` : nom, icône, mode plein écran, couleurs.
- `icon.svg` : icône de l'application.
- `service-worker.js` : mise en cache pour le hors ligne.

## Essayer en local
Un service worker ne fonctionne que sur HTTPS ou sur localhost :
    python3 -m http.server 8000
puis ouvrir http://localhost:8000

## Mettre en ligne
Copier le dossier sur n'importe quel hébergement statique en HTTPS (GitHub Pages, Netlify, etc.).

## Installer sur téléphone
- Android (Chrome) : menu ⋮ → « Installer l'application ».
- iPhone (Safari) : Partager → « Sur l'écran d'accueil ».

## Hors ligne
La première visite met en cache le jeu et three.js (chargé depuis cdnjs). Les visites suivantes fonctionnent sans réseau.
