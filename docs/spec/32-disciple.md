# §32 — Build disciple

> Application de la suite (§20), adresse `/disciple`. Faire des disciples qui en font.
> Référence visuelle : les dix maquettes « Build disciple » (leurs noms et chiffres sont des exemples, jamais livrés).

## Principes
- **Privé** : aucun partage entre comptes. L'utilisateur note lui-même les pas de ses disciples.
- **Aucun champ sensible** : prénom, qui l'accompagne, pas du chemin, engagements, rencontres et notes. Rien d'autre.
- **On part de rien** : aucun disciple, aucune leçon, aucun projet livrés. Tout se crée, se modifie et se supprime.

## Le chemin (six pas)
Assurance · Parole · Prière · Communion · Témoignage · Former un autre. Les pas se franchissent dans l'ordre ; le pas en cours est le premier non fait ; on peut revenir en arrière. À l'ajout d'un disciple, on choisit son pas de départ.

## Écrans
| Adresse | Écran | Contenu |
|---|---|---|
| `/disciple` | Aujourd'hui | « Voir {prénom} » : prochaines rencontres en cartes empilées (heure, lieu, pas, leçon) ; passage à préparer ; ses pas de la semaine ; mes pas (prier, écrire un mot) ; ma lignée. Bouton : ouvrir la rencontre (ou prévoir une rencontre, ou ajouter un disciple). |
| `/disciple/lignee` | Ma lignée | Arbre : moi, puis chaque génération ; 2 Timothée 2:2 (LSG 1910) ; ajouter un disciple. |
| `/disciple/d/<id>` | Un disciple | Chemin en lacets (pas faits, en cours, à venir), engagement en cours, dernière note ; préparer la rencontre, prévoir, modifier, supprimer. |
| `/disciple/lecons` | Leçons | Les leçons rangées en six colonnes (une par pas) : faites avec ce disciple, suivante, à venir. Chaque leçon (titre, passage, durée, question) est créée par l'utilisateur. |
| `/disciple/rencontre/<id>` | La rencontre | Chrono en anneau de quatre moments : Écouter, Lire, Prier, S'engager (10, 20, 10, 5 pour 45 min, au prorata de la durée de la leçon) ; texte du passage (Bibles intégrées) ; question à poser. Sans leçon choisie, la rencontre prend la suivante du chemin. Le chrono survit au rechargement. |
| `/disciple/pas/<id>` | Le prochain pas | Son pas (action, durée, rythme) sur 3, 7 ou 14 jours ; mes pas à moi : prier pour lui (heure), lui écrire un mot (jour). |
| `/disciple/engagements` | Les engagements | Un anneau par disciple, jours tenus ; on coche les jours ; encourager (partage d'un mot par le téléphone). |
| `/disciple/projets` | Projets | « Faire grandir » : frise de cinq mois (projets et événements), avancement en séances ; créer, modifier, supprimer. |
| `/disciple/cahier` | Cahier | Calendrier du mois (initiales les jours de rencontre) et notes privées. |
| `/disciple/parcours` | Parcours | « La multiplication » : personnes accompagnées (les miens, les leurs) mois par mois, qui forme, rencontres de l'année. |

Onglets : Aujourd'hui, Projets, Cahier, Parcours.

## Temps et rapport
Terminer une rencontre (au chrono, ou « elle a eu lieu » avec sa durée) ajoute au point **DISCIPLES** : une fois, et le temps passé. Sans ce point, la rencontre est gardée sans temps au rapport.

## Données
Fiches (§20) préfixées `disciple:` : `p:` disciple, `lecon:`, `rv:` rencontre, `pas:` engagement, `note:`, `projet:`. Supprimer un disciple supprime ses rencontres, engagements et notes ; ceux qu'il accompagnait passent à son propre accompagnateur. Le chrono en cours reste sur l'appareil (`luther-life:disciple-seance`).

## Pas fait
Rappels (notifications) : ils demandent un travail serveur. Partage entre comptes : hors périmètre.
