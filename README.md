# Nova Skip

[**Jouer dans le navigateur**](https://pierre-yves-cmd.github.io/HSG/) · [Conception](docs/design.md) · [Équilibrage](docs/balance.md)

[![Nova Skip, fusée devant le ciel violet](docs/home1280.jpg)](https://pierre-yves-cmd.github.io/HSG/)

Une fusée, deux tours, une pression. Quittez la planète orange quand votre trajectoire traverse le disque turquoise. Le point blanc au centre est votre meilleure chance de battre le record. Un tir dans le vide ou deux tours sans départ mettent fin au voyage.

<img src="docs/play390.jpg" width="21%" alt="Visée sur mobile"> <img src="docs/double.jpg" width="77%" alt="Saut double en paysage">

## Gravité variable

À partir du quatrième saut, les anneaux fléchés indiquent une déviation horaire ou antihoraire. Visez avec les pointillés courbes. Au départ, le nez peut pointer à côté de la planète même quand le tir est parfait. Les cibles doubles conservent le vol rectiligne.

![Visée courbe](docs/gravity.jpg)

## Pilotage

- Touchez le décor, cliquez ou pressez Espace pour partir en suivant les pointillés. P ou Échap suspend et reprend le vol.
- Suivez la ligne pointillée. Le cercle intérieur indique le cœur. Le sens peut s’inverser dès la quatrième cible.
- Au premier tour, lancez tôt si la ligne traverse déjà le disque. Si elle vient de dépasser le cœur, vous pouvez sacrifier le bonus de vitesse et attendre le deuxième passage.
- Dans les réglages, ajustez les trois volumes, réduisez les animations ou passez en plein écran sur navigateur compatible. Le bouton FR ou EN change la langue.

## Score et progression

Un contact vaut 100 points plus jusqu’à 100 selon la précision et 50 au premier tour. Les cœurs consécutifs multiplient le total par 2, 3, 4 puis 5. Sortir du cœur remet le multiplicateur à 1. Chaque huitième cible double le résultat. Un centre exact au premier tour vaut ainsi 500 au premier saut et 2 500 au huitième si la série continue.

Le mode classique varie les trajectoires. Le défi quotidien utilise la date UTC et un classement distinct. Partagez votre résultat depuis le bilan. Les succès récompensent le premier saut, trois cœurs consécutifs et seize sauts en un vol.

Les cinq meilleurs scores par mode, le meilleur combo, les statistiques et les réglages restent dans localStorage sous nova1. Le tableau quotidien change à minuit UTC. Si le stockage est bloqué, les données restent en mémoire pendant la session. Aucun compte ni classement distant.

## Développement

Depuis la racine, lancer `python -m http.server 8111` puis ouvrir http://localhost:8111/. Aucun assemblage ni dépendance en production.

- `node tests/sim.js` vérifie les règles et compare sept stratégies (Node 22+).
- Installer Playwright avec `pip install playwright && playwright install chromium`. Serveur actif, lancer `CHROME="" python tests/browser.py`. Les captures JPEG de docs sont régénérées. La variable URL permet de tester un déploiement.
- Le workflow Nova Skip QA teste localement les PR et vise le site public lors d’une exécution manuelle.
- Après fusion, actualiser la source Pages depuis une branche principale validée avec `git push origin main:gh-pages`. Garder la racine de gh-pages et le fichier .nojekyll. Contrôler le déploiement, puis exécuter la QA publique.

## Architecture et crédits

index.html et style.css hébergent les menus. Dans js, main pilote les états, la persistance et les entrées, lang centralise les textes, core calcule les trajectoires et les points. art et render peignent le décor, les planètes et les effets Canvas 2D. audio synthétise la musique et les sons avec Web Audio.

Illustrations procédurales, effets et composition originaux pour ce projet. Police [Fugaz One](https://github.com/google/fonts/tree/main/ofl/fugazone) de LatinoType, distribuée sous [SIL Open Font License 1.1](OFL.txt). Les captures proviennent du jeu exécuté dans Chromium avec une horloge de test.
