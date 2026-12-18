# Équilibrage de Nova Skip

Lancer `node tests/sim.js` à la racine du dépôt. Le script importe directement les règles de `js/core.js`. Les chiffres ci-dessous viennent d'une exécution sous Node 24.22.3. Les paramètres des joueurs simulés sont regroupés dans le tableau `profiles` du script.

## Fenêtres et équité

Pour un rayon relatif r et une vitesse angulaire ω, le disque est atteignable pendant 2 asin(r) / ω secondes par tour. Le cœur utilise 45 % du rayon. Le départ doit se faire dans la bonne direction, car le prolongement arrière de la trajectoire traverse aussi le disque.

| Tir | Disque, ms | Cœur, ms |
|---|---:|---:|
| 1 | 339 | 151 |
| Chaque 8e tir | 346 | 154 |
| 13 | 182 | 81 |
| 25 et suivants, hors bonus | 104 | 46 |

Les deux tours offrent chacun une fenêtre complète. L'angle central reste compris entre 1,8 et 5,34 radians. La demi-ouverture maximale vaut asin(0,29), soit moins de 0,295 radian. Les deux limites du tour sont donc toujours hors de la fenêtre. La vitesse plafonne à 3,1 rad/s. Sur 100 graines et 256 tirs par graine, le plus court délai observé avant l'ouverture était de 529 ms. Les assertions vérifient les deux bords, les deux tours, le déterminisme, le plafond de chaque tir, la rupture de série et le refus du dépassement de délai.

## 35 000 parties simulées

Chaque ligne représente 5 000 tentatives. Le profil passif ne tire jamais. Le profil hasard choisit un instant uniforme sur les deux tours. Les profils de visée ajoutent à l'instant idéal une erreur normale centrée d'écart type indiqué. Une erreur de 35 ms traduit une hypothèse de précision et ne constitue pas une mesure de joueur humain. Les tentatives de même indice partagent les mêmes erreurs pour comparer les stratégies. Aucun essai n'a atteint le garde-fou de 256 tirs réussis.

La durée de jeu modélisée additionne les temps de visée et 320 ms de vol par lancement. Elle exclut les menus, les transitions supplémentaires, les pauses et la latence du navigateur. Les quantiles P10 et P90 encadrent les 80 % centraux de la distribution. Les scores et les durées sont arrondis.

| Profil | Score moyen | P10 | Médiane | P90 | Maximum observé | Passages médians | Durée médiane / P90 en s |
|---|---:|---:|---:|---:|---:|---:|---:|
| Passif | 0 | 0 | 0 | 0 | 0 | 0 | 8,1 / 8,1 |
| Hasard | 25 | 0 | 0 | 0 | 1 888 | 0 | 4,6 / 8,0 |
| Débutant, 105 ms | 2 048 | 0 | 1 389 | 4 793 | 14 016 | 4 | 10,6 / 22,8 |
| Régulier, 65 ms | 6 949 | 2 037 | 6 694 | 11 844 | 21 672 | 11 | 25,4 / 38,2 |
| Expert, 35 ms | 21 387 | 14 012 | 20 655 | 29 613 | 59 700 | 25 | 47,2 / 65,3 |
| Expert, second tour | 16 716 | 10 926 | 16 152 | 23 135 | 46 350 | 25 | 122,3 / 166,0 |
| Expert, graine fixe 42 | 21 387 | 14 012 | 20 655 | 29 613 | 59 700 | 25 | 46,4 / 62,8 |

## Lecture et limites

- **Effet de la carte.** Chaque score du profil expert coïncide avec celui de la carte fixe à erreur égale. La graine change le temps de préparation, le sens et l'inclinaison. Le modèle connaît l'instant idéal. Il ne représente ni l'effort de lecture d'une inversion ni la mémorisation du défi quotidien.
- **Stratégie dominante.** À erreur égale, viser le centre au premier tour maximise les points. Attendre le second tour coûte 50 points de base avant multiplication sans allonger la fenêtre. Ce tour sert à récupérer une occasion déjà perdue. Au premier lancer, un centre vaut 500, un passage à 99 % du rayon vaut 151 et l'attente seule rapporte zéro.
- **Maximum théorique.** Les trois premiers centres parfaits au premier tour valent 500, 750 puis 1 000. Ensuite le maximum est 1 250, doublé tous les huit tirs. Pour N ≥ 3, il vaut donc 1 250 × (N + ⌊N/8⌋) − 1 500 au cumul. Les tests atteignent 358 500 sur 256 tirs parfaits pour chacune des 100 graines. Le jeu sans fin n'a pas de maximum global de conception.
- **Priorités de test humain.** Le dixième centile à zéro chez les débutants invite à observer la compréhension du premier départ. Au plateau, 46 ms couvrent moins de trois images à 60 Hz. Comparer les erreurs signées sur écrans tactiles et claviers avant de réduire cette fenêtre. Si les débutants manquent souvent le premier tir malgré une bonne lecture, essayer un rayon initial supérieur et rejouer le même protocole. Les écarts simulés entre profils ne mesurent pas le plaisir.
