# Secret Numbers

Mini-jeux et expériences HTML standalone, déployés sur **GitHub Pages à chaque push sur `main`**.

| Jeu | Chemin |
| --- | --- |
| Hub | `/` |
| Secret Numbers (fractales 360°) | `/secretnumbers/` |
| Flappy Hamster (runner) | `/flappyhamster/` |
| Les horloges du trou noir (simulation) | `/horlogesdutrounoir/` |
| Construis ton atome (science) | `/construistonatome/` |
| La particule relativiste (simulation) | `/particulerelativiste/` |
| Fil & Clou (dessin au fil) | `/filetclou/` |
| Tisseuse mathématique (dessin au fil) | `/tisseusemathematique/` |

| Fabrique à particules (science) | `/fabriquedeparticules/` |
| Arbres (création) | `/arbres/` |
| Raytracing par Lia (science) | `/raytracing/` |
| Protéines / ubiquitine (biologie) | `/proteins/` |
| Les gardiens de l’ADN (biologie) | `/gardiensadn/` |
| Mode H de la fusion (tokamak) | `/transition-L-H-tokamak/` |
| Pérovskite (énergie) | `/perovskite/` |
| Coupe de relief (géographie) | `/coupederelief/` |

## URLs

Après le premier déploiement :

- `https://favreau.github.io/SecretNumbers/`
- `https://favreau.github.io/SecretNumbers/secretnumbers/`
- `https://favreau.github.io/SecretNumbers/flappyhamster/`
- `https://favreau.github.io/SecretNumbers/horlogesdutrounoir/`
- `https://favreau.github.io/SecretNumbers/construistonatome/`
- `https://favreau.github.io/SecretNumbers/particulerelativiste/`
- `https://favreau.github.io/SecretNumbers/filetclou/`
- `https://favreau.github.io/SecretNumbers/tisseusemathematique/`

- `https://favreau.github.io/SecretNumbers/fabriquedeparticules/`
- `https://favreau.github.io/SecretNumbers/arbres/`
- `https://favreau.github.io/SecretNumbers/raytracing/`
- `https://favreau.github.io/SecretNumbers/proteins/`
- `https://favreau.github.io/SecretNumbers/gardiensadn/`
- `https://favreau.github.io/SecretNumbers/transition-L-H-tokamak/`
- `https://favreau.github.io/SecretNumbers/perovskite/`
- `https://favreau.github.io/SecretNumbers/coupederelief/`

## Déploiement

Le thème commun se trouve dans `theme.css`. Chaque application peut le charger avec
`<link rel="stylesheet" href="../theme.css">` dans son élément `head`.
Le script `scripts/build-pages.py` découvre les dossiers contenant un `index.html`
et incorpore le thème dans les pages publiées, y compris pour les nouvelles applications.
Pour modifier les couleurs et les contrôles de toutes les pages, modifiez `theme.css`.

Le workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) publie le site via GitHub Actions.

Dans le dépôt GitHub : **Settings → Pages → Source = GitHub Actions**.
