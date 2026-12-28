# §42 — Winning - Luther IA

Application de la suite (§20), adresse `/winning-luther-ia`, groupe « Making God Known to Others » : gagner des étudiants pour Christ à travers **Luther AI** (« L'IA pour les étudiants : étudie mieux, crée plus, fais-toi embaucher »), par de vraies relations.

L'app démarre **vide** (aucune donnée d'exemple). Elle **n'envoie rien** : un texte d'invitation se copie, ou s'ouvre dans la feuille de partage ou dans WhatsApp (`wa.me` sans numéro). Thème « Le Signet » en relief.

## Écrans
| Adresse | Titre | Contenu | Bouton noir |
|---|---|---|---|
| `/winning-luther-ia` | Cette semaine | Le rythme (un rond par geste), à voir cette semaine, prier pour eux (trois), prochain rendez-vous ; semaines d'avant pour rattraper | J'ai rencontré quelqu'un |
| `…/nouveau` | Une rencontre | Prénom, étape, prochain pas (propositions selon l'étape), date facultative | Garder |
| `…/personnes` | Personnes | Liste, filtre par étape | Ajouter une personne |
| `…/personne/<id>` | Prénom | Prochain pas (fait, changer), prière, chemin en cinq étapes, rapport, retirer | J'ai prié pour… |
| `…/rendez-vous` | Rendez-vous | À venir, puis passés | Nouveau rendez-vous |
| `…/rv/<id>` (`nouveau`) | Sorte ou titre | Sorte, titre, jour, heure, lieu ou lien ; après : a eu lieu, présents ; vague : inscrits, mentors, places ; invitation | Garder |
| `…/parcours` | Parcours | Demandes de mentorat du mois, six mois, semaines au rythme, gestes du mois, chemin, vague en cours | — (« Modifier les objectifs ») |
| `…/objectifs` | Mes objectifs | Chaque cible et l'échéance | Garder les objectifs |

Onglets : Semaine · Personnes · Rendez-vous · Parcours.

MentorIA (Agents IA, §44) : « Cette semaine » mène à ses idées de contenu ; une idée marquée publiée dans MentorIA coche le rond suivant (vidéo ou LinkedIn) de la semaine.

## Règles
- **Rythme** (semaine du lundi) : 2 vidéos (TikTok et Instagram), 1 publication LinkedIn, 1 tournoi IA en direct ; pendant une vague, 1 rencontre de mentorat. Toucher un rond coche, le toucher encore décoche. Une semaine est **tenue** quand toutes les cibles sont atteintes. Une coche rattrapée est datée du dimanche de sa semaine.
- **Tournoi tenu** : marqué « a eu lieu » (au plus tôt le jour même), il coche la semaine de sa date sans doubler une coche faite à la main ; le décocher ou le supprimer retire cette coche.
- **Personne** : prénom, étape (Intéressé → Accompagné → Ami → A entendu l'Évangile → A cru), prochain pas. Seuls s'y ajoutent le dernier jour de prière, le jour d'ajout et la trace du rapport. Aucun nom de famille, numéro, détail de vie ou de santé ; les écrans de saisie le rappellent. Contrairement à Winning (§29), l'étape est rattachée au prénom : c'est le chemin que cette application suit.
- **Vague de mentorat** : trois mois à partir du premier jour, une rencontre par semaine, 100 places par défaut, un nombre de mentors de confiance (pas de noms).
- **Demandes de mentorat** : un nombre par mois, saisi à la main (corrigeable pour les mois passés).
- **Objectifs** (modifiables) : ceux du rythme, 1 atelier par mois, 100 nouveaux étudiants demandant un mentorat par mois, d'ici le 1er janvier 2028.
- **Supprimer** : en deux touches.

## Données (fiches `winningia:`, §20 ; aucune table)
- `winningia:personne:<id>` : `{ prenom, etape, suite { texte, jour }, prie, cree, rapport { evang, ames } }`.
- `winningia:semaine:<lundi>` : les coches `{ video, linkedin, tournoi, mentorat }`, chacune `{ jour, rv? }`.
- `winningia:rv:<id>` : `{ sorte, titre, jour, heure, lieu, tenu, presents, places, inscrits, mentors }`.
- `winningia:mois:<AAAA-MM>` : `{ n }` demandes de mentorat.
- `winningia:reglages` : les objectifs.

## Rapport
- Première fois qu'une personne atteint « A entendu l'Évangile » : 1 à `nombre:personnes` au point **EVANG** ; « A cru » : 1 à `nombre:ames` au point **ÂMES** (sauter directement à « A cru » compte les deux). Une seule fois par personne, datée du jour où l'étape est touchée.
- Revenir à une étape plus basse efface la saisie correspondante. « Retirer du rapport » l'efface sans changer l'étape (déjà comptée ailleurs, par exemple dans Winning) ; elle n'est alors pas recréée.
- Retirer une personne laisse au rapport ce qui y est.
- Point relié à aucun projet : rien n'est écrit.
- Aucun temps, et rien d'autre (vidéos, tournois, ateliers) ne va au rapport.

## Hors de cette version
Rappels par notification, publication ou statistiques des réseaux, comptes pour les mentors ou les étudiants, lien entre une personne et une vague.
