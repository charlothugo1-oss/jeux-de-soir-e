# Jeux de soirée

Appli de jeux de soirée à jouer sur un seul téléphone qu'on se passe, de 1 à 20 joueurs.

- Site statique : `index.html`, `games/*.js`, `assets/`, `icons/`.
- Installable et utilisable hors ligne (PWA) : `manifest.webmanifest` et `sw.js`.
- Petit bac en ligne : `games/room.js` relie les téléphones par des serveurs MQTT publics et gratuits (aucun compte nécessaire).
- Mode « À deux » : `games/duo.js` (4 à la suite, Morpion, Bataille navale, Tu me connais ?, Yams). Les jeux en ligne à deux passent par le même salon que le petit bac.
- Catégorie « Concepts YouTube » : `games/youtube.js` (Boîtes mystère, L'Intrus, Trouve la règle, Cent pour cent, Vrai ou fake). Des adaptations libres de concepts de vidéos, avec nos propres noms et contenus. Boîtes mystère se joue aussi en ligne (même salon que la Mafia en ligne).
- Contenu en plus de décembre 2026 : `games/ameliorations.js` (questions, catégories, thèmes de l'Imposteur, Devine-Neuf, mimes, Vrai ou fake…). « Qui pourrait » se joue maintenant dans Qui de nous deux, et Le Palmier est une variante du Cercle de feu.
- Catégorie « Solo contre l'IA » : `games/solo.js` (Échecs, Dames, Reversi, Magnat, Le Manoir mystère), 4 niveaux d'IA. Magnat et Le Manoir mystère reprennent des mécaniques connues avec un plateau, des noms et des règles à nous. Magnat et Le Manoir se jouent aussi en ligne à deux (l'hôte fait tourner la partie et les IA).
- Arène : `games/arene.js` (Échecs, Dames, Reversi, Dernière carte) : contre l'IA (4 niveaux), à deux sur le même téléphone, ou en ligne. 4 à la suite, Morpion et Bataille navale ont aussi un niveau Extrême et apparaissent dans Solo.
- Cartes contre l'IA : `games/cartes.js` (Bataille, Président, Rami) et `games/belote-tarot.js` (Belote, Tarot).
- `games/jeux-solo.js` : Petits chevaux contre l'IA, Démineur et Sudoku (4 niveaux).
- Bourré ou pas ? : `games/test-bourre.js` (5 mini-épreuves, verdict sur 100). C'est un jeu, pas une mesure de l'alcool : le rappel « si t'as bu, tu conduis pas » reste affiché sur tous les verdicts.
- Accueil : les joueurs repliés sur une ligne, puis les catégories en grandes tuiles, rangées en trois familles (En groupe ; Cartes, plateau et casino ; À deux ou seul). Chaque tuile ouvre sa page avec la liste des jeux (les jouables d'abord). En bas : Un jeu au hasard, Soirée auto, Classement, Packs. Familles, phrases et sous-parties se règlent dans `CAT_INFO`, `FAMS` et `CAT_SUBS` (index.html). La loupe en haut trouve un jeu par son nom.
- Publication : GitHub Pages (https://charlothugo1-oss.github.io/jeux-de-soir-e/), à chaque modification de la branche `main`.

Après une modification des fichiers listés dans `sw.js`, augmenter `CACHE` (`jds-v1` → `jds-v2`) n'est pas obligatoire (l'appli prend toujours la version en ligne quand il y a internet), mais ça nettoie les anciennes copies.
