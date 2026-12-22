# §33 — Actions évangéliques

> Application de la suite (§20), adresse `/actions`. Préparer et mener des actions d'évangélisation en équipe : **prier, préparer, inviter, agir, suivre**.

## Principes
- **Aucune liste des personnes rencontrées** : sur le terrain on ne compte que des nombres (conversations, décisions, contacts). Le suivi des personnes appartient aux applications Winning (§29 à §31).
- **Équipiers** : un prénom et un rôle, rien d'autre (ni numéro, ni adresse).
- **Aucun envoi groupé** : l'application n'envoie rien. L'invitation est un texte à copier, à envoyer à une personne à la fois.
- **Autorisation** : chaque liste de préparation commence par ce qui permet d'agir dans ce lieu (Ville, établissement, salle, règles du lieu, demande de la personne en ligne). Commencer sans l'avoir cochée demande une confirmation.
- Aucune donnée au départ : tout se crée, se corrige, se supprime.

## Écrans
Quatre onglets : **Aujourd'hui · Projets · Cahier · Parcours**.

### Aujourd'hui (`/actions`)
La prochaine action (celle en direct d'abord, sinon la première à venir) : jour, nom, plan stylisé (rendez-vous et lieu), billet (temps avant de partir, horaire, objectif, équipe), les cinq pas, l'avancement de la préparation. Bouton noir selon le pas (Prier, Préparer la sortie, Inviter, Commencer la sortie, Reprendre le direct, Écrire le rapport) ; « + » : nouvelle action ; icône : calendrier. Sous la carte, les actions passées à conclure (rapport ou suivi). Sans action : invitation à en créer une, avec Matthieu 9.37.

### Nouvelle action (volet, sert aussi à corriger)
Six genres (Sortie, Campus, Soirée film, Tracts, En ligne, Autre), nom (à défaut, le genre), jour (Demain, samedi prochain, autre date), heures, lieu, rendez-vous et objectif facultatifs, campagne facultative. La ligne d'autorisation du genre est ajoutée à la liste. Suppression en deux appuis (le temps et les nombres mis au rapport sont retirés).

### Calendrier (`/actions/calendrier?mois=AAAA-MM`)
Mois avec l'icône de chaque action, aujourd'hui cerclé de rouge, puis la liste des actions du mois. Toucher un jour ne montre que ses actions et permet d'en créer une à cette date.

### Le chemin d'une action (`/actions/action/<id>`)
Cinq pas sur un chemin, de bas en haut, le pas courant cerclé de rouge (une sortie menée en direct prend la date où elle a eu lieu ; pas de rapport avant le jour prévu) :
| Pas | Fait quand | Toucher |
|---|---|---|
| Prier | « J'ai prié » (Matthieu 9.38) | volet de prière |
| Préparer | toute la liste est cochée | la liste |
| Inviter | « Invitations faites » | volet : nombre d'amis invités, texte à copier |
| Agir | la sortie est terminée | le direct |
| Suivre | rapport écrit et « Suivi fait » | rapport, puis volet de suivi (lien Winning) |

### Préparer (`…/preparer`)
La liste en cartes : cochée (pleine), à faire (pointillés, point rouge sur la suivante). Toucher coche ou décoche. « Modifier la liste » : libellé, précision, qui s'en charge, ajout, retrait. Listes de départ selon le genre.

### Équipe (`…/equipe`)
Toi et les équipiers en ronde, avec leur rôle pour cette action. Ajouter un équipier (déjà connu ou nouveau), changer son rôle, le retirer de l'action ou de l'équipe. **Deux à deux** (Luc 10.1) : des binômes avec leur endroit.

### En direct (`…/direct`)
Chrono depuis « Commencer la sortie ». Grand compteur de conversations (toucher = +1), décisions et contacts (+1), « −1 » annule le dernier ajout. Tout est enregistré à chaque appui, hors ligne compris. « Terminer la sortie » mène au rapport.

### Rapport en 60 secondes (`…/rapport`)
Secondes écoulées sur 60, les trois nombres (corrigeables), l'humeur (Difficile, Bien, Joyeux), « À retenir », et au choix un témoignage au cahier. Une action passée jamais lancée peut aussi recevoir son rapport.

**Dans mon rapport** (coché par défaut) : durée de la sortie et « personnes à qui j'ai parlé moi-même » au point **EVANG** (`temps`, `nombre:personnes`) ; « âmes » au point **ÂMES** (`nombre:ames`, zéro par défaut pour ne pas compter deux fois ce qui est déjà noté dans Winning). « Personnes » n'est prérempli que si l'on était seul. Corriger le rapport remplace ces saisies.

### Projets (`/actions/projets`, `/actions/campagne/<id>`)
Les campagnes : une grande carte pour la prochaine (actions faites sur le total), les autres de côté, puis la liste. Une campagne datée montre un carré par jour, plein les jours d'action faite. Créer, corriger, supprimer (les actions restent).

### Cahier (`/actions/cahier`)
« Ce que Dieu a fait » : témoignages (jour, lieu, texte), sans le nom de la personne ; « Partage accepté » ou « Pour toi seul ». Le texte se copie seulement si le partage est accepté. 1 Corinthiens 3.6.

### Parcours (`/actions/parcours?annee=AAAA`)
Actions faites de l'année, mois par mois (un carré par action), totaux des trois nombres, « Rendre grâce » (un mot gardé au cahier).

## Fiches (préfixe `actions:`)
- `actions:a:<id>` : action (genre, nom, jour, heures, lieu, rendez-vous, objectif, campagne, prière, liste, équipe, binômes, invités, direct, rapport, suivi).
- `actions:m:<id>` : équipier `{ prenom, role }`.
- `actions:c:<id>` : campagne `{ nom, debut, fin }`.
- `actions:t:<id>` : témoignage `{ jour, lieu, texte, partage, action }`.

## Pas fait
Rappels (ils demandent un travail côté serveur), dictée vocale propre à l'application (le clavier de l'iPhone suffit), carte réelle.
