# §29 — Winning

Application de la suite (§20), adresse `/winning` : gagner des âmes sur le terrain. Une réponse doit se trouver en quelques secondes, même hors ligne.

## Écrans
| Adresse | Titre | Contenu | Bouton noir |
|---|---|---|---|
| `/winning` | Aujourd'hui | Morts dans le monde depuis minuit (estimation), un point pour mille personnes, objectif du jour, personnes à voir | Je suis avec quelqu'un |
| `/winning/avec` | Que te dit-on ? | Recherche (mot, objection, verset), six bulles, les autres réponses, question pour ouvrir | L'Évangile en 3 minutes |
| `/winning/reponse/<id>` | L'objection | Un chemin en 5 étapes : écouter, demander, l'image, le verset, la bonne nouvelle ; « À dire maintenant » | Étape suivante, puis Montrer le pont |
| `/winning/montrer` | Le pont | Le pont dessiné en 5 temps, un verset par temps, à montrer | Suivant, puis Laisser quelque chose à lire |
| `/winning/offrir` | Laisse-lui de quoi lire | Code à scanner : Évangile de Jean, vidéo, église, liens ajoutés | C'est donné, je note |
| `/winning/noter[/<personne>]` | Où en est la personne ? | Semé · Réfléchit · Veut revoir · A cru ; prénom, prochaine étape, projet, temps | Garder dans mon cahier |
| `/winning/cahier` | Ceux que tu accompagnes | Les personnes autour, cerclées si à voir cette semaine | Noter une conversation |
| `/winning/personne/<id>` | Prénom | Le chemin : étapes faites, prochaine, propositions | Noter notre rencontre |
| `/winning/projets` | Là où tu sèmes | Carte, lieux et objectifs | Nouveau projet |
| `/winning/parcours` | Ce que tu as semé | Graines, conversations, décisions ; liste des conversations (corriger, retirer) | M'entraîner |
| `/winning/entrainement` | Entraînement | Cinq situations inventées, trois répliques, explication | Valider, puis Suivant |

Onglets : Aujourd'hui · Projets · Cahier · Parcours.

## Contenu intégré
- Douze réponses, chacune avec son chemin complet ; versets Louis Segond 1910 (saisis de mémoire : à relire sur une édition de référence avant de s’y fier mot à mot).
- Le pont en cinq temps et la marche à suivre quand la personne veut croire.
- Cinq situations d'entraînement (profils inventés, annoncés comme tels).

## Estimation des décès
Source : ONU, *World Population Prospects 2024*, variante moyenne : **63 637 314** décès projetés en 2026 (≈ 2 par seconde, ≈ 174 000 par jour) et **64 625 684** en 2027 (valeurs relevées le 2026-12-22 via populationpyramid.net, qui cite cette source). Compteur = rythme annuel moyen × temps écoulé depuis minuit (fuseau du profil). Toujours présenté comme une estimation, avec l'année de la projection ; après 2027, la projection 2027 reste affichée avec son année.

## Données (fiches `winning:`, §20)
- `winning:personne:<id>` : **prénom** et **prochaine étape** (texte, jour, heure) ; les étapes faites sont d'anciennes prochaines étapes avec leur date. Rien d'autre : ni religion, ni santé, ni adresse, ni téléphone, ni question posée, ni lieu de rencontre.
- `winning:semence:<id>` : une conversation — jour, étape (semé / réfléchit / veut revoir / a cru), projet, minutes, objet laissé, saisies du rapport. **Sans prénom ni lien vers une personne** : l'état spirituel n'est jamais rattaché à quelqu'un.
- `winning:projet:<id>` : nom, objectif, unité (conversations ou jours).
- `winning:offre:<id>` : titre, précision, lien.
- `winning:reglages` : objectif de conversations par jour (1 par défaut).

## Rapport
Chaque conversation notée ajoute 1 à `nombre:personnes` (et le temps choisi) au point **EVANG** ; « A cru » ajoute 1 à `nombre:ames` au point **ÂMES**. Corriger ou retirer la conversation corrige la saisie. Sans projet relié au point, rien n'est ajouté.

## Mesures affichées
Graines = toutes les conversations notées ; conversations = celles au-delà de « Semé » ; décisions = « A cru ». Objectif du jour = conversations notées aujourd'hui.

## Hors de cette version
Rappels (ils demandent un envoi côté serveur), partage à plusieurs, carte réelle (la carte est un dessin), lecture hors ligne des pages ouvertes par les codes à scanner.
