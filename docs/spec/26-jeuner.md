# §26 — Jeûner

> Application de la suite (§20), adresse `/jeuner`. « Chercher Dieu, avec sagesse » : les jeûnes de l'utilisateur et ce qu'il y cherche.

## Des jeûnes modérés et bornés
| Forme | Durée | Repère |
|---|---|---|
| Un repas | le repas de midi | un repas donné à la prière |
| Jusqu'à 15 h | de 6 h à 15 h (9 h) | eau permise |
| Jusqu'à 18 h | de 6 h à 18 h (12 h) | eau permise |

- **Plafonds** : 12 h au plus, l'eau toujours permise ; **un seul** jeûne par jour ; **3 jours de jeûne au plus sur 7 jours** consécutifs (tous projets confondus) ; une série compte **8 dates au plus**. Aucune forme plus longue, aucun réglage libre des heures.
- Rien sur le poids, le corps ou les calories.
- **Une seule note de prudence**, à la planification : « Tu peux rompre à tout moment. Arrête si tu te sens mal. Malade, enceinte ou sous traitement : vois d'abord un médecin. »
- On peut rompre avant l'heure : le jour compte, sans reproche (« discipline avec grâce »). Une date passée non marquée se marque « vécu » ou se retire.

## Ce qu'on garde
- **Projet** (l'intention, « pour quoi tu jeûnes ») : intention, forme, avec qui (texte libre, facultatif), ses dates (chacune avec un nom d'étape modifiable, l'heure où le jeûne a été rompu, les moments priés), exaucé (date et mot, facultatif). Créer, modifier, supprimer.
- **Mot du cahier** : « Je demande », « J'ai reçu » ou « Merci », daté, relié ou non à un projet. Créer, modifier, supprimer.
- Fiches `jeuner:projet:<id>` et `jeuner:mot:<id>` (§20). Jeûner n'a pas de point au rapport : aucun temps enregistré.

## Écrans
| Adresse | Écran |
|---|---|
| `/jeuner` | **Aujourd'hui** : l'intention du jour, l'arc de la journée (fin, prochain moment de prière), l'étape du chemin, avec qui ; « Prier maintenant », puis « Rompre en douceur » à l'heure. Sans jeûne ce jour : le prochain, ou l'invitation à en prévoir un. |
| `/jeuner/moment/<projet>` | **Moment de prière** en trois temps : Lis (un verset), Écoute, Demande. « Amen » ouvre le cahier ; le moment est noté si c'est un jour de jeûne. |
| `/jeuner/projets` | **Projets** : le chemin du prochain, les autres, les exaucés ; « Nouveau jeûne ». |
| `/jeuner/projet/<id>` | **Un projet, un chemin** : les dates en étapes le long d'un sentier ; toucher une étape pour la renommer, la marquer vécue ou la retirer ; ajouter un jour ; marquer exaucé ; modifier ; supprimer. |
| `/jeuner/prevoir`, `/jeuner/modifier/<id>` | **Prévoir** : intention, forme, quand (aujourd'hui, demain, autre jour), combien de fois (une fois, chaque semaine ou chaque mois, 2 à 8), seul ou avec d'autres. |
| `/jeuner/cahier`, `/jeuner/ecrire/<id?>` | **Cahier** « Ce que tu as reçu » et **Écrire**. |
| `/jeuner/parcours` | **Parcours** : l'année en 52 semaines, jours vécus, prières exaucées. |
| `/jeuner/rompre/<date>` | **Rompre en douceur** : rendre grâce (Psaume 107:1), un verre d'eau, un repas simple, un merci ; « J'ai rompu le jeûne ». |

Versets : Louis Segond 1910 (Jacques 1:5, Matthieu 6:18, Matthieu 7:7, Psaume 37:5, Philippiens 4:6, Psaume 107:1).

## Pas encore fait
- **Rappels** (moments de prière, veille du jeûne, heure de rompre) : demandent un travail côté serveur.
- **Partage** avec les compagnons : « avec qui » est un simple texte, rien n'est envoyé ni reçu.
