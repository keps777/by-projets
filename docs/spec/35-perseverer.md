# §35 — Persévérer

La communion fraternelle : « Ils persévéraient dans l’enseignement des apôtres, dans la communion fraternelle, dans la fraction du pain, et dans les prières. » (Actes 2:42, Louis Segond 1910).

Adresse `/perseverer`. Aucun point du rapport : rien n'y est envoyé. Tout est privé, rangé en fiches `perseverer:` (§20), hors ligne comme le reste. L'application commence **vide** : aucun nom ni chiffre d'exemple.

## Onglets

| Onglet | Adresse | Question |
|---|---|---|
| Aujourd'hui | `/perseverer` | Qui manque autour du feu ? |
| Rencontres | `/perseverer/rencontres` | Combien de semaines ensemble ? |
| Entraide | `/perseverer/entraide` | Quel geste cette semaine ? |
| Cahier | `/perseverer/cahier` | Qu'avons-nous vécu ? |

Chaque écran principal porte une grande image en relief, dessinée avec les données, avec un état vide et une description lue (`aria-label`). Un seul bouton plein en bas. Nuit (défaut) et jour.

## Frères et sœurs
- Prénom (obligatoire), numéro (facultatif), rythme souhaité des nouvelles : 1, 2, **3** (défaut), 4 semaines ou 2 mois.
- Les **nouvelles** : des dates, ajoutées par « J'ai eu des nouvelles » (aujourd'hui) ou à la main (date passée), et retirables. Une présence notée à une rencontre (Cahier) compte aussi comme des nouvelles ce jour-là, sans être recopiée.
- **À l'écart** : le nombre de jours depuis les dernières nouvelles atteint le rythme. Sans aucune nouvelle notée, on compte depuis le jour de l'ajout.
- Supprimer quelqu'un (deux appuis) retire aussi ses gestes d'entraide et sa présence dans le Cahier ; les notes du Cahier restent.

## Aujourd'hui : le feu
- Ceux qui sont dans les temps sont assis autour du feu ; ceux à l'écart sont en rouge, hors du cercle, reliés par un pointillé. Au-delà de la place disponible, « +N ».
- Sans sélection, l'écran montre la personne la plus en retard (à défaut, celle restée le plus longtemps sans nouvelles). Toucher un pion la sélectionne.
- Carte de la personne : prénom et « Pas de nouvelles depuis 3 semaines » ; la toucher permet de modifier.
- **Appeler** (`tel:`), **Écrire** et **Vocal** (`https://wa.me/…`, qui ouvre la conversation) : seulement si un numéro a été donné. L'application n'envoie jamais rien et ne prépare aucun texte.
- WhatsApp exige l'indicatif du pays : `+…` ou `00…` ; un numéro nord-américain à 10 chiffres reçoit le 1. Sinon seuls les appels sont proposés et l'écran le dit.
- Bouton du bas : « J'ai eu des nouvelles de … » (annulable aussitôt). Si la personne montrée a déjà donné des nouvelles aujourd'hui : « Ajouter quelqu'un ».

## Rencontres
- **La carte de l'année** : un pavé par semaine (ISO, 52 ou 53). Une semaine se dresse dès qu'une rencontre y est notée au Cahier ; la semaine en cours est rouge. Titre : « N semaines ensemble ». Les années passées qui ont des notes restent consultables.
- Une rencontre : nom, date, heure (facultative), lieu (facultatif), « chaque semaine » ou une seule fois. Créer, modifier, supprimer. Pour une rencontre hebdomadaire : « Pas cette fois » retire une seule date ; on peut la rétablir.
- **Cette semaine** (lundi à dimanche) : les dates des rencontres, avec la réponse « J'y vais », « Peut-être » ou « Sans moi ». « Plus tard » : la prochaine date des autres. « Toutes les rencontres » : pour modifier ou supprimer.
- **Inviter** ouvre le partage de l'iPhone avec la rencontre en texte (ou la copie) : la personne choisit à qui et envoie elle-même.
- Bouton du bas « Noter la rencontre » : la dernière date passée (7 jours) pas encore notée (hors « Sans moi »), sinon une note libre. Sans aucune rencontre ni note : « Ajouter une rencontre ». « Souvenirs » ouvre le Cahier.

## Entraide : les uns les autres
- Trois gestes, chacun avec son verset (Segond 1910) : **Porter** (Galates 6:2), **Encourager** (1 Thessaloniciens 5:11), **Servir** (Galates 5:13).
- Un geste : pour qui, quoi (« le déménagement »), un détail facultatif, la semaine choisie, fait ou non.
- L'image : deux piliers, moi et la personne, portent la même charge (le « quoi ») ; rouge tant que ce n'est pas fait ; en pointillé quand rien n'est choisi.
- Bouton du bas : « Je le fais cette semaine », puis « C'est fait », puis « Choisir un autre geste ».
- Les semaines d'avant restent visibles ; un geste non fait peut être reporté à cette semaine, modifié ou supprimé.

## Cahier
- Après une rencontre : **Qu'as-tu reçu ?**, **Qu'as-tu donné ?**, **Pour qui prier ?**, qui était là. Tout est facultatif : garder une note vide dit seulement « nous nous sommes vus ».
- Une seule note par date de rencontre ; une note libre porte son nom et sa date (jamais dans le futur).
- Historique du plus récent au plus ancien, modifiable et supprimable ; les prières des 30 derniers jours sont remises en haut.
- L'image : une pile, une dalle par rencontre notée.

## Hors de cette version
Rappels (ils demanderaient un envoi par le serveur), photos souvenirs, import des contacts, partage du Cahier.
