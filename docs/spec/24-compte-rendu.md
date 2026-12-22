# §24 — Compte-rendu

> Application de la suite (§20), adresse `/compte-rendu`. Le rapport de l'utilisateur à ses responsables, autour d'un seul geste : **« Envoyer mon compte-rendu »**.

## Même moteur que les Rapports (§9)
Aucun calcul propre : points, mesures, objectifs, bloc Croisade, **texte** (codes, format, langue), préréglages de destinataires, marque « envoyé » et « modifié depuis l'envoi » sont ceux de Luther Life. Un compte-rendu envoyé ici apparaît envoyé dans Rapports et ses Archives, et inversement. Elle porte sur **tous les points actifs** du rapport. Présentation Le Signet, nuit par défaut et jour.

Quatre onglets : **Aujourd'hui · Rattraper · Bilan · Historique**.

## Aujourd'hui (`/compte-rendu`, et `/compte-rendu/jour/AAAA-MM-JJ` pour un jour passé)
- Surtitre : le jour et son état (« en cours jusqu’à » l’heure du rapport, « à envoyer », « envoyé à », « à renvoyer » ; « pas envoyé » pour un jour passé).
- **Pour qui** : une pastille « Pour … » ouvre un volet avec les préréglages des Rapports, et « Ajuster les points » qui coche ou décoche point par point. Le choix est partagé avec l’export des Rapports.
- **La ronde** : les points du message en ronds autour du sceau, qui dit « n tenus sur m » (parmi ceux du message), « Envoyé ✓ » ou « Modifié ». Rond plein = tenu, arc = commencé, vide = rien, pointillé = sans mesure. Dans le rond : le fait (avec l’attendu pour les comptes, « 4/7 ») ; l’attendu complet et les livres se lisent dans la saisie et dans le message.
- Chaque rond **se voit comme un bouton** : pastille « + », enfoncement au toucher, et la ligne « Touche un rond pour le compléter ».
- **Plus de huit points** (ou des codes longs) : la ronde devient une grille de quatre colonnes, le code entier écrit sous chaque rond. Les codes restent lisibles avec douze points ou plus.
- « +n hors message » ouvre les autres points, qui se complètent de la même façon.
- **Saisie rapide** (toucher un rond) : la valeur, l’objectif, la veille, quatre boutons d’ajout (−5, +5, +15, +30 min ; −1, +1, +2, +3…), « Exact » pour taper le total, « +1 p » / « +5 p » par livre suivi, « Atteint · objectif » puis le point suivant. « Tout saisir » ouvre la saisie du jour des Rapports (note, passages, livres, autre jour). Les écritures sont celles des Rapports (saisie manuelle du jour). Une mesure sans réglage rapide (note, heure, poids, choix, référence seule) ouvre directement la saisie complète.
- **Croisade** : jour n sur 40 et suivi oui / non.
- **Chrono** lancé ou arrêté mais non validé : pastille « à compter » ; la saisie propose « Arrêter et valider » (son temps n’est pas encore compté).
- **Le message** (bulle, à côté du bouton noir) : « Ce que recevra … », comme sur WhatsApp ou en texte exact, « Copier le texte ».
- Bouton noir « Envoyer mon compte-rendu » : feuille de partage du téléphone (WhatsApp…), sinon copie. Partagé ou copié, le jour est marqué envoyé ; partage annulé, rien n’est marqué. Déjà envoyé sans changement : « Envoyer à nouveau » ; changé depuis : « Renvoyer mon compte-rendu », et « Voir l’envoi » montre l’ancien texte.

### « Parti. »
Après un envoi du jour, un plein écran le confirme : destinataire, points tenus, heure, **série** et les 14 derniers jours, Marc 6:30 (Louis Segond 1910), « Terminé » ou « Envoyer à nouveau ». Si le texte n’a pu être que copié, il dit « Copié. » et rappelle de le coller. Sur un jour passé, il annonce les jours qui attendent encore.

### Série d’envoi
Nombre de soirs d’affilée dont le compte-rendu est parti (marque « envoyé », d’ici ou des Rapports, même rattrapé plus tard). Aujourd’hui pas encore envoyé ne casse pas la série. **Record** : la plus longue suite. La bande des 14 derniers jours (signet plein = parti, pointillé = pas parti, pâle = avant le début, rouge = aujourd’hui) mène au rattrapage.

## Rattraper (`/compte-rendu/rattraper`)
Les jours **non envoyés des 14 derniers jours** (hors aujourd’hui, jamais avant la première saisie), en signets puis en cartes ; l’onglet porte leur nombre. Chaque jour s’envoie d’un bouton, ou se relit et se complète en le touchant (sa page montre les autres jours « Encore à envoyer »). Le bouton noir envoie **tous les jours en un seul message** (du plus ancien au plus récent) et marque chacun ; la bulle permet de le lire et de copier les textes (ce qui les marque aussi). Plus rien en attente : « À jour. », la série, Galates 6:9.

## Bilan (`/compte-rendu/bilan?onglet=semaine|mois`)
- Semaine ou mois, avec flèches ; part des points du message tenus et jours envoyés.
- Semaine : les huit dernières semaines en colonnes, puis par point le total fait / attendu, la **série** (jours tenus d’affilée à la fin de la période ; la journée en cours ne la casse pas), une marque par jour et les **jours tenus** (atteints / jours comptés jusqu’à aujourd’hui).
- Mois : un calendrier (un anneau par jour, un trait sous les jours envoyés ; toucher un jour l’ouvre), puis une tuile par point (jours tenus, total, série).
- Les points hors du message se déplient à la demande.
- La synthèse partagée est le texte « Rapport de la semaine / du mois » des Rapports. Puce facultative « Ajouter jours tenus et séries » (ajoute un bloc à la fin ; décochée par défaut). Une synthèse déjà partie sans changement : « Semaine envoyée ✓ » (on peut l’envoyer encore).

## Historique (`/compte-rendu/historique`)
Le nombre de comptes-rendus envoyés et le record, trois mois en étagères de signets, puis la liste (jours, semaines, mois) du plus récent au plus ancien, avec destinataire et date d’envoi (« Afficher plus »). Toucher : texte envoyé, copier, envoyer à nouveau, ouvrir la journée.

Les rappels (notification à l’heure du rapport propre à cette application) ne sont pas faits : ils demanderaient un travail côté serveur.

## Fiches
`rendu:envoi:<jour|semaine|mois>:<début>` → `{ vue, debut, envois: [{ le, destinataire, texte }] }` (les 5 derniers). La marque « envoyé » d'un jour reste dans la table `rapports`, comme dans Luther Life.
