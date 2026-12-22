# §24 — Compte-rendu

> Application de la suite (§20), adresse `/compte-rendu`. Le rapport de l'utilisateur à ses responsables, autour d'un seul geste : **« Envoyer mon compte-rendu »**.

## Même moteur que les Rapports (§9)
Aucun calcul propre : points, mesures, objectifs, bloc Croisade, **texte** (codes, format, langue), préréglages de destinataires, marque « envoyé » et « modifié depuis l'envoi » sont ceux de Luther Life. Un compte-rendu envoyé ici apparaît envoyé dans Rapports et ses Archives, et inversement. Elle porte sur **tous les points actifs** du rapport.

Quatre onglets : **Aujourd'hui · Rattraper · Bilan · Historique**.

## Aujourd'hui (`/compte-rendu`, et `/compte-rendu/jour/AAAA-MM-JJ` pour un jour passé)
- Chaque point avec son état en un coup d’œil (rond plein = tenu, demi = commencé, vide = rien), son « fait / attendu » et ses livres ; les points du destinataire d’abord, les autres repliés sous « n autres points, hors de ce message ». Résumé « n points tenus sur m » ; avant l'heure du rapport la journée est « en cours ».
- Toucher un point ouvre la saisie du jour des Rapports (mêmes écritures, livres compris). La croisade a son suivi oui / non. Un chrono lancé ou arrêté mais non validé est signalé, avec « Arrêter et valider » : son temps n'est pas encore compté.
- **Pour qui** (au-dessus des points) : les préréglages (puces) ; « Ajuster les points » coche ou décoche point par point. Le choix est partagé avec l'export des Rapports.
- **Le message** : aperçu exact du texte, lien « Copier le texte ».
- Bouton noir « Envoyer mon compte-rendu » : feuille de partage du téléphone (WhatsApp…), sinon copie. Partagé ou copié, le jour est marqué envoyé ; partage annulé, rien n'est marqué. Déjà envoyé sans changement : « Envoyer à nouveau » ; changé depuis : « Renvoyer mon compte-rendu », et l'ancien texte reste consultable.

## Rattraper (`/compte-rendu/rattraper`)
Les jours **non envoyés des 14 derniers jours** (hors aujourd'hui, jamais avant la première saisie). Chaque jour s'envoie d'un bouton, ou se relit et se complète en le touchant. Le bouton noir envoie **tous les jours en un seul message** (du plus ancien au plus récent) et marque chacun.

## Bilan (`/compte-rendu/bilan?onglet=semaine|mois`)
- Semaine ou mois, avec flèches. Par point : totaux fait / attendu de la période, **jours tenus** (atteints / jours comptés jusqu'à aujourd'hui), **série** (jours tenus d'affilée à la fin de la période ; la journée en cours ne la casse pas), une marque par jour.
- La synthèse partagée est le texte « Rapport de la semaine / du mois » des Rapports. Puce facultative « Ajouter jours tenus et séries » (ajoute un bloc à la fin ; décochée par défaut).

## Historique (`/compte-rendu/historique`)
Tous les comptes-rendus envoyés (jours, semaines, mois), du plus récent au plus ancien, avec date d'envoi et destinataire. Toucher : texte envoyé, copier, envoyer à nouveau, ouvrir la journée.

## Fiches
`rendu:envoi:<jour|semaine|mois>:<début>` → `{ vue, debut, envois: [{ le, destinataire, texte }] }` (les 5 derniers). La marque « envoyé » d'un jour reste dans la table `rapports`, comme dans Luther Life.
