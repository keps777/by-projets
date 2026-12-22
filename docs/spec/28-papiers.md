# §28 — Mes papiers

> Application de la suite (§20), adresse `/papiers`. Mes documents personnels et leurs échéances : **rien n'expire par surprise**.

## 28.1 Limite de cette version (stricte)

Une **fiche par document**, et rien d'autre : type, nom, titulaire, date d'échéance, endroit où se trouve l'original, chemin de renouvellement, historique.

- **Aucun numéro** de document ni d'identité, et aucun champ qui en invite un.
- **Aucune photo, aucun fichier** (ni appareil photo, ni import, ni copie à partager).
- Raison : les fiches sont des notes en clair (§20). Numéros et images demandent d'abord le **chiffrement** et un **stockage privé**.
- Garde-fou dans chaque champ libre : un texte qui ressemble à un numéro (7 chiffres ou plus à la suite, ou lettres suivies de 5 chiffres ou plus ; les dates ne comptent pas) est refusé à l'enregistrement. C'est un filet, pas une garantie.

Parties de la maquette **laissées de côté** : photo et « Ajouter par photo », numéro masqué, « Copie avec filigrane », partage, verrou Face ID, « Projets », « Cahier » et « Écrire vite » (appels et références), dossiers, réglages.

## 28.2 La fiche

| Champ | Règle |
|---|---|
| Type | Liste fermée (passeport, permis de conduire, carte d'identité, acte de naissance, carte d'assurance maladie, visa, permis d'études / de travail / de séjour, assurance, immatriculation, bail, diplôme, contrat, autre). Il donne la famille (Identité, Santé, Immigration…). |
| Nom | Obligatoire ; prérempli par le type. |
| Titulaire | Facultatif. |
| Échéance | Une date, ou « sans échéance ». |
| Original | Facultatif : où il est rangé. |
| Délai | Combien de mois avant l'échéance lancer le renouvellement : 1, 2, 3 (défaut), 6 ou 12. |
| Étapes | Chemin de renouvellement : nom, date « avant le » facultative, fait le. |
| Historique | Lignes datées, écrites à la main ; un renouvellement en ajoute une. |

Tout se crée, se corrige et se supprime. Supprimer une fiche demande une confirmation.

## 28.3 Calculs

- **À lancer le** = échéance moins le délai (fin de mois ramenée au dernier jour : 31 mai moins 3 mois = 28 ou 29 février).
- **État** : sans échéance · à venir · à lancer (date atteinte) · expiré (lendemain de l'échéance).
- **Ordre** : par date à lancer (les retards d'abord), puis les papiers sans échéance.
- **Anneau** (Aujourd'hui) : à venir, jours avant de lancer, l'arc se remplit sur la dernière année ; à lancer, jours avant l'expiration, l'arc couvre le délai ; expiré, jours depuis l'expiration, anneau plein.
- **Repères** (fiche) : 6, 3 et 1 mois avant l'échéance, cochés quand la date est atteinte. Ce ne sont pas des notifications.

## 28.4 Écrans

Onglets : **Aujourd'hui · Papiers · Parcours**. Un seul bouton noir en bas.

| Écran | Adresse | Contenu |
|---|---|---|
| Aujourd'hui | `/papiers` | Le papier le plus pressant : titre, anneau, pile des trois premiers ; « Préparer … » ; liens vers tous les papiers et l'ajout. Vide : la promesse et « Ajouter mon premier papier ». |
| Papiers | `/papiers/tous` | Toutes les fiches en cartes ; recherche au-delà de 8. |
| Fiche | `/papiers/papier/:id` | Carte du papier, temps restant, repères, historique ; « Renouveler » ; corriger, supprimer. |
| Ajouter / corriger | `/papiers/ajouter`, `/papiers/modifier/:id` | Le formulaire. |
| Chemin | `/papiers/chemin/:id` | Les étapes en file verticale ; le bouton noir coche la suivante ; « J'ai reçu le nouveau » note la nouvelle échéance, ajoute l'historique et remet les étapes à zéro. Un exemple général de cinq étapes peut être posé quand la liste est vide (à adapter d'après le site officiel). |
| Parcours | `/papiers/parcours` | Toutes les dates (à lancer, expire) dans l'ordre, autour d'aujourd'hui. |

## 28.5 Données

Une fiche par document, étiquette `papiers:p:<id>` (§20). Aucune table, aucun point du rapport, aucun temps compté. Hors ligne comme le reste.

## 28.6 Pas encore fait

- **Rappels** (notification avant échéance) : demandent un travail côté serveur.
- Photos, fichiers, numéros : après le chiffrement et le stockage privé.
- Dossiers à remettre, partage d'une copie, verrou.
