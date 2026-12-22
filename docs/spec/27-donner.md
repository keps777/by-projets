# §27 — Donner (« don à l'homme »)

> Application de la suite (§20), adresse `/donner`. Honorer ceux qui me conduisent et bénir ceux que Dieu place près de moi : voir le besoin, préparer, semer en secret.

## Principes
- **Aucun paiement** n'est fait par l'application : elle note seulement ce qui a été donné ou ce qui est prévu.
- **Montants** en dollars canadiens, gardés en **cents** (entiers). Toujours **masqués** à l'ouverture d'un écran ; on les affiche à la demande.
- **Personnes** : prénom et lien, rien d'autre. Rien de délicat (santé, argent, confidences) : l'écran le rappelle.
- **Aucune donnée d'exemple** : tout est créé, modifié et supprimé par l'utilisateur.
- Pas de rappel par notification (voir « Plus tard ») ; pas de point du rapport.

## Écrans
Quatre onglets : **Aujourd'hui · Projets · Cahier · Parcours**.

| Adresse | Écran |
|---|---|
| `/donner` | « Qui bénir cette semaine ? » (sans personne : une invitation et Galates 6:6) : l'orbite (au centre, le nombre de personnes à bénir ; en grand celles qui ont un geste prévu cette semaine ou en retard, en petit les autres), les gestes prévus, les suivants sous « Plus tard ». Bouton « J'ai donné ». |
| `/donner/noter` | Pour qui (ou « Autre » : ajouter sur place), quoi (repas, cadeau, argent, temps, service, mot), montant facultatif, « c'est fait » ou « à préparer », date, précision facultative. |
| `/donner/geste/:id` | Le même écran pour corriger ; un geste prévu se marque « C'est fait » ; suppression. |
| `/donner/seme/:id` | « C'est semé. » : la graine, « Prendre de ses nouvelles » (3 jours, 1 semaine, non — ajoute un geste prévu), 2 Corinthiens 9:7. |
| `/donner/personnes` | Tout le monde. |
| `/donner/personne/:id` | La personne : le dernier besoin entendu, le fil (passé, ici, à venir), l'historique. « Préparer quelque chose ». |
| `/donner/personne/nouvelle`, `…/:id/modifier` | Prénom et lien ; suppression. |
| `/donner/projets` | « Ce que tu prépares » : une carte dessinée par projet (table à places, objets à réunir, étapes). |
| `/donner/projet/:id` | Le chemin des étapes (l'étape en cours est rouge), le compteur, le budget masqué. |
| `/donner/projet/nouveau`, `…/:id/modifier` | Titre, pour qui, date, compteur (places ou objets), étapes, budget et dépensé ; suppression. |
| `/donner/cahier` | « Ce que tu entends » : Besoins, Idées, Mercis. « En faire un geste ». |
| `/donner/ecrire` | Écrire ou corriger une entrée ; suppression. |
| `/donner/parcours` | « Ton jardin » : une plante par geste fait, douze mois ; toucher un mois liste ses gestes. Totaux : gestes, personnes, montant masqué. « Rendre grâce » ouvre le Cahier sur un merci. |

## Données
Fiches cachées (§20), préfixe `donner:` : `donner:p:` personne, `donner:g:` geste, `donner:n:` entrée du cahier, `donner:j:` projet.

- **Geste** : personne, type, jour, fait ou prévu, montant en cents ou rien, précision, entrée du cahier d'origine.
- **Supprimer une personne** efface ses entrées du cahier et ses gestes prévus ; les gestes déjà faits restent dans le jardin, sans nom.

## Plus tard
Rappels des gestes prévus (travail côté serveur), dictée dans le cahier.
