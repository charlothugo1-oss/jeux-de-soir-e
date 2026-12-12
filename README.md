# Jeux de soirée

Appli de jeux de soirée à jouer sur un seul téléphone qu'on se passe, de 1 à 20 joueurs.

- Site statique : `index.html`, `games/*.js`, `assets/`, `icons/`.
- Installable et utilisable hors ligne (PWA) : `manifest.webmanifest` et `sw.js`.
- Petit bac en ligne : `games/room.js` relie les téléphones par des serveurs MQTT publics et gratuits (aucun compte nécessaire).
- Mode « À deux » : `games/duo.js` (4 à la suite, Morpion, Bataille navale, Tu me connais ?, Yams). Les jeux en ligne à deux passent par le même salon que le petit bac.
- Publication : GitHub Pages (https://charlothugo1-oss.github.io/jeux-de-soir-e/), à chaque modification de la branche `main`.

Après une modification des fichiers listés dans `sw.js`, augmenter `CACHE` (`jds-v1` → `jds-v2`) n'est pas obligatoire (l'appli prend toujours la version en ligne quand il y a internet), mais ça nettoie les anciennes copies.
