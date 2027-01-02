# §51 — Aujourd'hui (`/aujourdhui`)

> Demande de Luther (2 janv. 2027) : les activités du jour en points 1., 2.… avec leurs points (priorité, difficulté, fréquence, proximité de l'heure), le temps fait sur 24 h et sur le prévu de chaque tâche, un bouton pour ajouter une tâche ; les temps viennent des applications ou sont saisis à la main.

## D'où viennent les activités
Les **blocs du jour de Luther Life** (§7), sans liste à part : une tâche ajoutée ici est une tâche de Luther Life (elle apparaît au Fil, avec son rappel).

## Les points
| Critère | Points |
|---|---|
| Priorité | Basse 1 · Moyenne 3 · Haute 5 · Critique 8 |
| Difficulté | Facile 1 · Moyenne 3 · Difficile 5 · Très difficile 8 |
| Fréquence (lue dans la récurrence) | Chaque jour 1 · 4 à 6 j. par semaine 2 · 2 ou 3 j. 3 · 1 fois par semaine 5 · chaque mois 7 · une seule fois 8 |
| Heure | à moins de 3 h : +1 · moins d'1 h : +3 · moins de 15 min : +5 · c'est l'heure : +6 · heure passée : +4 |

Priorité et difficulté non réglées : Moyenne. La liste est classée du plus au moins de points et bouge avec l'heure. Les activités faites passent dessous ; les **points gagnés** du jour sont la somme de leurs points (sans le bonus d'heure).

## Le temps
- En haut : le temps fait aujourd'hui **sur 24 h** (toutes les saisies « temps » du jour, le chrono en cours, le temps noté à la main), avec un repère à l'heure qu'il est.
- Sur chaque activité : **fait / prévu**. Fait = le chrono ou la saisie du bloc, le temps ajouté à la main, puis le temps enregistré par son application ou son projet.
- **Reprise d'une application** : RDQD, Prier, Bible, Dévorer, Ensemble, Évangélisation (par le point du rapport). « Automatique » : le projet de la tâche, sinon deviné d'après le titre ; on peut choisir ou dire « aucune ». Plusieurs tâches sur la même source : le temps les remplit dans l'ordre des heures, le surplus reste à la dernière servie.
- Temps ajouté à la main sur une tâche reliée : il est aussi enregistré au projet (donc dans l'application et le rapport).
- Une activité est **faite** quand son bloc est fait ou quand le temps atteint le prévu.

## Fiches
`aujourdhui:choix:<tâche>` (priorité, difficulté, source) · `aujourdhui:temps:<bloc>` (secondes ajoutées à la main, saisies créées). Aucune table de plus.

## Code
`app/src/apps/aujourdhui/` : `logique.ts` (points, répartition, calculs purs, testés), `depot.ts`, `Aujourdhui.svelte`, `composants/`. Parcours : `app/e2e/aujourdhui.spec.ts`.
