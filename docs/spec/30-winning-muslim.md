# §30 — Winning Muslim

> Application de la suite (§20), adresse `/winning-muslim`. Préfixe de fiches `muslim:`. Aucun point du rapport : aucun temps n'est chronométré.

## But

Parler de Jésus à ses amis musulmans : prier pour eux, les écouter, répondre brièvement et avec respect, garder le prochain pas.

## Principes

- **Loyauté** : chaque réponse commence par ce que croit l'ami, dit comme il pourrait l'accepter. Aucune moquerie, aucune attaque contre des personnes, ni contre leur Prophète.
- **Sobriété** : d'un ami suivi, on ne garde qu'un **prénom** et le **prochain pas** (quoi, jour, heure), plus les pas déjà faits et les jours où l'utilisateur a prié. Ni nom de famille, ni question, ni sujet de prière rattaché à la personne.
- **Sécurité** : rappel « ne parle pas de vos échanges sans son accord » ; un bouton (l'œil) **masque les prénoms** à l'écran (« Ami 2 », prénoms remplacés par « ••• » dans les textes libres). Le réglage reste sur l'appareil.
- **Aucune donnée d'exemple** : l'application démarre vide ; tout se crée, se modifie et se supprime.

## Écrans

Onglets : Aujourd'hui · Projets · Cahier · Parcours.

| Écran | Adresse | Contenu |
|---|---|---|
| Aujourd'hui | `/winning-muslim` | Pour qui prier (anneau des 30 derniers jours, « J'ai prié », qui se reprend), la question à maîtriser, le prochain rendez-vous, 1 Timothée 2:4. |
| Je suis avec quelqu'un | `…/direct` | Roue des six questions, recherche par mot, « Lui montrer » (verset en grand), « Lui offrir » (partage d'un lien vers Luc), l'Évangile en 3 minutes. |
| L'Évangile | `…/evangile` | Dessin du pont, quatre phrases et versets, « Qu'est-ce que tu en penses ? », noter la rencontre. |
| Une question | `…/question/<id>` | Écoute, précise, montre (verset), demande ; mise en garde ; « À savoir ». Pour la Bible : frise des manuscrits. |
| Verset en grand | `…/montrer/<verset>` | Sans prénom ni menu. |
| Entraînement | `…/exercice[/<question>]` | Cinq profils fictifs, trois réponses, retour sur chacune ; la première réponse compte. |
| Projets | `…/projets` | La table des amis et les projets (titre, précision, étapes, échéance). |
| Un ami | `…/ami/<id>` | Chemin (pas faits, pas en cours, la suite), prochain pas, prière, noter la rencontre. |
| Cahier | `…/cahier` | Bulles des questions posées (filtre), notes, écrire / modifier / supprimer. |
| Parcours | `…/parcours` | Réponses prêtes (six secteurs, trois crans), conversations, amis suivis, jours de prière, l'année en 52 semaines. |

## Règles

- **Pour qui prier** : un ami pas encore porté aujourd'hui ; d'abord celui dont le rendez-vous tombe dans les sept jours, sinon celui qui attend depuis le plus longtemps.
- **Question à maîtriser** : pas encore prête, la plus souvent posée.
- **Cran** : un par jour différent avec une bonne réponse à l'entraînement, trois au plus (« prête »).
- **Séance** : cinq profils ; la question demandée d'abord, puis les moins maîtrisées ; l'ordre tourne d'un jour à l'autre.
- **Noter la rencontre** : crée une note (question posée, ce qu'on retient) **sans prénom**. Si un ami est choisi, seul son prochain pas est mis à jour ; un pas fait rejoint son chemin.
- **Parcours** : « conversations » = rencontres notées dans l'année ; une semaine est marquée « conversation », sinon « prière ».

## Données

Fiches (notes cachées, §20), synchronisées avec le compte, absentes du Carnet et du PDF : `muslim:ami:<id>`, `muslim:note:<id>`, `muslim:projet:<id>`, `muslim:appris`.

## Contenu — **à relire**

Les six réponses, les douze profils d'entraînement et les références sont un premier jet, **à faire relire** (un pasteur et, si possible, une personne qui connaît bien l'islam) avant de s'y fier.

- Versets : Louis Segond 1910 (`contenu/versets.ts`), un extrait reprend un passage continu.
- Vérification faite : références du Coran (2:79, 3:45, 4:48, 4:157-158, 4:171, 5:13, 5:46-47, 5:116, 7:8-9, 19, 33:40, 61:6, 101:6-9, 112), manuscrits, Tacite et hadith ont été recoupés par **recherche web, sur les titres et adresses des résultats seulement**, sans lire les pages. La relecture doit ouvrir les sources.
- Manuscrits : dates volontairement larges (rouleau d'Ésaïe « avant Jésus-Christ », Sinaïticus « IVe siècle », Coran « VIIe siècle »). « 250 ans et plus » découle des deux dernières. Le siècle du P52, non confirmé, n'est pas affiché.
- Lien offert : Luc en Louis Segond sur levangile.com.

## Pas fait dans cette version

- **Vidéos** : aucune (aucune source légale choisie) ; les boutons « Vidéo » des maquettes sont remplacés par « Noter la rencontre ».
- **Rappels** (rendez-vous, prière) : demanderaient le serveur.
- Verrouillage par code de l'application : remplacé par le masquage des prénoms.
- Par rapport aux maquettes, la fiche d'un ami ne montre ni sa dernière question ni son sujet de prière (règle de sobriété).
