# §26 — Jeûner

> Application de la suite (§20), adresse `/jeuner`. « Chercher Dieu, avec sagesse » : les jeûnes de l'utilisateur, ce qu'il demande et ce qu'il reçoit. Règle d'écran : une action principale, aucun jargon, un débutant comprend.

## Des jeûnes modérés et bornés
| Forme | Durée | Repère |
|---|---|---|
| Un repas | le repas de midi | un repas donné à la prière |
| Jusqu'à 15 h | de 6 h à 15 h (9 h) | eau permise |
| Jusqu'à 18 h | de 6 h à 18 h (12 h) | eau permise |
| Autre chose | la journée, jusqu'au soir | écrans, réseaux sociaux, séries, jeux ou texte libre |

« Autre chose » est un choix de même rang que la nourriture, présenté comme le bon choix pour qui ne doit pas jeûner de nourriture.

### Bornes (à ne pas changer)
- Nourriture : **12 h au plus**, l'eau toujours permise ; **3 jours au plus sur 7** jours consécutifs, tous jeûnes confondus. Aucune forme plus longue, aucun réglage libre des heures de jeûne.
- **Un seul** jeûne par jour, quelle que soit la forme ; **8 jours au plus** pour un même jeûne (série ou jours ajoutés).
- Les bornes sont vérifiées à la création, à l'ajout d'un jour, au changement de date et au passage d'« autre chose » à la nourriture.
- Un jour de nourriture vécu puis retiré (ou son jeûne supprimé) compte encore dans les 3 sur 7 (fiche `jeuner:memoire`). Pour corriger une erreur : « Annuler « vécu » » puis retirer.
- On ne prévoit pas un jeûne pour aujourd'hui quand son heure de fin est passée.
- Rien sur le poids, le corps ou les calories. Aucune série à battre, aucun score, aucun badge ; aucun compteur de jours jeûnés mis en avant.
- **Une seule note de prudence**, au choix de la nourriture : « Tu peux rompre à tout moment. Arrête si tu te sens mal. Malade, enceinte ou sous traitement : vois d'abord un médecin. »
- On peut rompre à tout moment une fois le jeûne commencé : le jour compte, sans reproche. Avant l'heure de début, il n'y a rien à rompre : on change de jour ou on retire.
- Changer la forme d'un jeûne vaut pour les jours à venir ; les jours vécus gardent la leur.

## Ce qu'on garde
- **Jeûne** (`jeuner:projet:<id>`) : intention, forme, « sans quoi » (autre chose), avec qui (facultatif), demandes, heures des moments de prière (facultatif), jours (nom d'étape, rompu, moments priés, veille préparée), prière exaucée (date et mot).
- **Demande** : un sujet de prière précis de l'intention ; on peut la marquer « réponse reçue » avec une date et un mot, la corriger, la retirer.
- **Mot du cahier** (`jeuner:mot:<id>`) : « Je demande », « J'ai reçu » ou « Merci », daté, relié ou non à un jeûne et à un jour.
- Les fiches d'avant restent lisibles : tout nouveau champ est facultatif. Jeûner n'a pas de point au rapport.

## Écrans
| Adresse | Écran |
|---|---|
| `/jeuner` | **Aujourd'hui** (voir plus bas). |
| `/jeuner/prevoir` | **Prévoir**, quatre questions, une par écran : pour quoi, de quoi, quand (et combien de fois : une fois, chaque semaine ou mois, 2 à 8), récapitulatif avec « avec qui ». Au premier jeûne : une phrase dit ce que c'est, « un repas » est proposé. |
| `/jeuner/modifier/<id>` | **Modifier** : intention, forme, avec qui. |
| `/jeuner/projets` | **Mes jeûnes** : le chemin du prochain, les autres, les exaucés. |
| `/jeuner/projet/<id>` | **Un jeûne** : les demandes, le chemin des jours (toucher un jour : renommer, changer de date, marquer vécu, relire, retirer), ajouter un jour, partager, prière exaucée, modifier, supprimer. |
| `/jeuner/veille/<jour>` | **La veille** : trois choses simples à préparer, l'intention, « C'est prêt ». |
| `/jeuner/moment/<id>` | **Moment de prière** : Lis (un verset), Écoute, Demande (intention et demandes). « Amen » ouvre le cahier ; le moment est noté si c'est un jour de jeûne. |
| `/jeuner/lire`, `/jeuner/lire/<n>` | **Lire** : des passages sur la prière et le jeûne, tirés des textes intégrés (Darby ou Martin, §19). Aucun texte recopié. Pas de récit de jeûne extrême dans la liste. |
| `/jeuner/rompre/<jour>` | **Rompre en douceur** (ou terminer) : rendre grâce, trois pas simples. |
| `/jeuner/relecture/<jour>` | **Relire** la journée : ce que je demandais, réponses reçues, ce que j'ai reçu, merci. Rien d'obligatoire. |
| `/jeuner/parcours` | **Réponses** : les demandes et prières exaucées, puis l'année en 52 semaines. |
| `/jeuner/cahier`, `/jeuner/ecrire/<id?>` | **Cahier** (avec recherche dès 4 mots) et **Écrire**. |

### Aujourd'hui
- **Rien encore** : ce qu'est un jeûne, en trois pas ; « Prévoir mon premier jeûne ».
- **Jour de jeûne** : l'arc de la journée et la prochaine prière ; les moments de prière avec leurs heures (**réglables**, 1 à 4) ; le jour sur le chemin ; lire un passage. « Prier maintenant », puis « Rompre en douceur » à l'heure.
- **Jeûne rompu** : l'arc s'arrête à l'heure de la rupture ; « Relire ma journée ».
- **Veille** : « Préparer demain ».
- **Sinon** : le prochain jeûne ; les jours passés sans réponse se marquent « vécu » ou se retirent.

## Partage
« Partager mon intention » prépare un texte (intention, jours à venir, demandes ouvertes) que l'utilisateur relit et corrige, puis envoie par la feuille de partage du téléphone (ou copie). L'application n'envoie rien d'elle-même.

## Annuler
Retirer un jour, une demande, un mot ou un jeûne, marquer vécu ou rompre : une barre « Annuler » reste quelques secondes. Supprimer un jeûne demande en plus une confirmation. Ajouter ou déplacer un jour efface l'annulation en attente (les bornes restent sûres).

## Versets
Louis Segond 1910 dans les moments de prière et à la rupture (Jacques 1:5, Matthieu 6:18, Matthieu 7:7, Psaume 37:5, Philippiens 4:6, Psaume 107:1).

## Pas encore fait
- **Rappels** (moments de prière, veille, heure de rompre) : demandent un travail côté serveur.
- **Compagnons** : « avec qui » est un simple texte ; rien n'est reçu des autres.
