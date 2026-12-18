# Nova Skip · choix de conception

Le thème libre invite à partir du geste. Sur un téléphone tenu d'une main, peut-on faire sentir au joueur qu'il a gagné en précision sans lui demander de viser avec le doigt ? Les cinq pistes explorent cette question dans un univers spatial commun.

## Ce que les jeux de score nous apprennent

| Référence | Ce que le joueur apprend | Décision pour Nova Skip |
|---|---|---|
| Super Hexagon | Les deux directions s'apprennent vite. Le temps de survie mesure ensuite la capacité à reconnaître un motif dans un mouvement continu. Une relance brève transforme la dernière erreur en exercice. | Garder une seule cible à lire. Après un échec, laisser rejouer tant que le geste manqué reste en mémoire. |
| Downwell | Tirer modifie aussi la chute. Prolonger une série fait hésiter entre prendre un risque et retrouver un appui. | Le même tir décide du passage et de la valeur de la série. Accepter le bord comme solution de secours. |
| 2048 | Le glissement s'apprend en un essai. Les fusions sont lisibles une par une, puis le joueur apprend à organiser plusieurs coups. Le record peut survivre à la grille. | Séparer la mémoire du record et l'état de la tentative. Rendre chaque gain attribuable à un geste. |
| Hextris | Tourner pour aligner les éléments oblige à partager son attention entre le centre et la périphérie. Un délai de combo renforce la pression. | Limiter la zone à surveiller au trajet entre deux disques. Faire dépendre la série de la précision pour éviter un second chronomètre. |
| Balatro (2024) | Des combinaisons connues facilitent l'entrée. L'ordre des opérations et les multiplicateurs donnent un intérêt aux décisions tardives. Voir le score se construire fait partie du plaisir. | Rendre le multiplicateur visible, plafonner son poids et laisser le joueur agir dès le coup suivant. |

Lecture de conception qualitative. Références techniques consultées pour la gestion de la relance et du record dans [2048](https://github.com/gabrielecirulli/2048/blob/master/js/game_manager.js) et pour le partage de score dans [Hextris](https://github.com/Hextris/hextris/blob/gh-pages/index.html). Les autres observations relèvent de l'analyse des mécaniques connues. Aucune ressource de ces jeux n'est intégrée.

## Cinq propositions

### Nova Skip · synchronisation

**Bondir de planète en planète en choisissant la fraction de seconde où la fusée pointe vers le cœur.**

Le pilote orbite autour du monde orange. Une pression sur l'écran, un clic ou Espace lance la fusée radialement. Il faut atteindre le disque turquoise avant d'épuiser deux tours. Une trajectoire extérieure ou un départ trop tardif termine le voyage.

Le bord rapporte un passage et interrompt la série. Le cœur augmente la série et la valeur des coups suivants. Au premier passage, faut-il accepter un tir imparfait ou garder une dernière occasion ? Le contact déclenche une onde et une note dont la hauteur traduit la réussite. Le joueur apprend à anticiper, puis à corriger son avance selon le rayon apparent et la vitesse. Les configurations changent, la graine quotidienne UTC permet de retravailler le même parcours.

Excellent potentiel tactile, car le pouce peut rester hors de la trajectoire. Risque de monotonie si le délai idéal devient constant. Réalisation simple grâce au calcul géométrique du tir, avec une vigilance particulière sur la latence des entrées.

### Marée de verre · pilotage continu

**Ramener des cristaux fragiles à travers les courants d'une géante gazeuse.**

Le convoyeur incline une voile par glissement horizontal ou avec les flèches. Il traverse des portes avant que les chocs ne brisent sa cargaison. Chaque cristal livré vaut des points, une livraison intacte double le lot. Une soute pleine augmente l'inertie, ce qui rend le choix de la route déterminant.

Les arches de verre se déploient en accords de harpe à la livraison. Apprendre à contrebraquer ouvre les couloirs étroits. Courants et embranchements varient selon le secteur. Le doigt peut masquer les portes proches sur mobile. Les longues lignes droites risquent de lasser. Réalisation difficile pour garantir des routes franchissables avec chaque masse.

### Écho lunaire · mémoire rythmique

**Répondre au chant de balises perdues avant que leur signal disparaisse.**

Le radioastronome écoute un motif puis le reproduit en touchant deux moitiés d'écran ou avec deux touches. Trois erreurs coupent la liaison. Chaque réponse juste rapporte des points pondérés par l'écart au temps fort. Une phrase parfaite fait entrer une nouvelle voix.

Les balises gravent des arcs sur fond noir, chaque timbre possède un symbole. Les silences et syncopes se complexifient, puis des familles de motifs alternent. Les deux pouces conviennent bien au jeu. L'écoute imposée ralentit les relances. La diversité des latences audio rend la notation équitable difficile.

### Jardin d'orbites · puzzle spatial

**Faire fleurir un réseau de satellites avant que ses racines ne saturent l'espace.**

Le jardinier relie deux nœuds par glissement ou sélection successive au clavier. Une boucle fermée récolte les fleurs intérieures. La partie cesse quand aucune liaison légale ne subsiste. Les points croissent avec la surface utile, mais attendre une grande boucle condamne parfois le seul passage libre.

Des filaments dorés vibrent comme des cordes pincées à chaque récolte. Préserver des ouvertures devient la compétence centrale. Les constellations et les obstacles renouvellent le problème. Le petit écran rend les nœuds voisins difficiles à distinguer. Risque de lenteur chez les joueurs qui calculent chaque coup. Difficulté moyenne liée à la détection des intersections et des impasses.

### Forge solaire · gestion de chaleur

**Maintenir une étoile en fusion juste sous son seuil de rupture.**

Le forgeron maintient le bouton ou Espace pour chauffer et relâche pour refroidir. Chaque impulsion doit produire un lingot. Surchauffe ou extinction met fin à la forge. Le score dépend du temps passé dans une bande étroite avant chaque frappe. Une coulée parfaite libère une gerbe de métal sur un coup de gong.

La maîtrise repose sur l'anticipation de l'inertie thermique. Les alliages changent le refroidissement et la cadence des frappes. Idéal pour un pouce, avec un risque de cadence répétitive et de fatigue lors des maintiens. Difficulté moyenne pour rendre les changements de régime prévisibles.

## Arbitrage

Notes de conception sur 10, à distinguer de résultats de tests joueurs. Chaque note est multipliée par le poids indiqué puis les contributions sont additionnées.

| Piste | Plaisir 25 % | Rejouabilité 20 % | Maîtrise 15 % | Sensations 15 % | Art 10 % | Originalité 10 % | Faisabilité 5 % | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Nova Skip | 10 | 9 | 8 | 10 | 9 | 8 | 10 | **9,20** |
| Marée de verre | 7 | 8 | 9 | 7 | 9 | 8 | 6 | 7,75 |
| Écho lunaire | 8 | 7 | 8 | 9 | 8 | 7 | 6 | 7,75 |
| Jardin d'orbites | 7 | 8 | 9 | 6 | 9 | 8 | 8 | 7,70 |
| Forge solaire | 8 | 7 | 7 | 8 | 9 | 8 | 7 | 7,70 |

Nova Skip devance les deux poursuivants de 1,45 point. Le premier tir, son résultat et la correction à tenter se lisent sur une même droite. Cette propriété justifie de concentrer le prototypage sur la précision du départ.

## Vérifications pour les prochaines itérations

- Masquer les consignes et demander à un nouveau joueur de prédire où ira la fusée. Si la réponse est tangentielle, renforcer le repère radial.
- Pour une cible immobile de rayon R à distance D du centre de départ et une vitesse angulaire ω, la fenêtre complète dure 2 asin(R/D) / |ω| secondes. Refaire le calcul pour le cœur et contrôler que le premier passage reste accessible. Vérifier séparément les cibles mobiles.
- Comparer sur une même graine deux coups au bord et deux coups au cœur. Contrôler que la prise de risque paie et que laisser tourner la fusée ne rapporte rien.
- Si attendre systématiquement le second tour devient la meilleure stratégie, mesurer le temps inactif avant de modifier le barème.
