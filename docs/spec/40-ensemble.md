# §40 — Ensemble (prier avec d'autres)

Application de la suite (§20) à l'adresse `/ensemble`. Point du rapport **PWO**, mesure `temps`. Fiches `ensemble:` (aucune table ni migration).
Thème « Le Signet », nuit par défaut et jour. L'application démarre **vide** : aucun nom ni chiffre d'exemple ; tout se crée, se modifie et se supprime (deux appuis).

## Principes
- Un seul compte : **rien n'est partagé en ligne** entre personnes. Pour associer quelqu'un, on prépare un message à copier ou à ouvrir dans WhatsApp ; **rien ne part seul**.
- Sur les personnes, on ne garde que ce qui est saisi (prénom, jour de rendez-vous et numéro facultatifs, promesses). Les feuilles rappellent : **ne rien noter de délicat**.

## Navigation
Onglets : **Aujourd'hui · Projets · Cahier · Parcours**.

| Adresse | Écran |
|---|---|
| `/ensemble` | Aujourd'hui |
| `/ensemble/porte` | Tout ce qu'on porte : sujets et personnes |
| `/ensemble/personne/:id` | Une personne |
| `/ensemble/direct` | La prière à plusieurs, en direct |
| `/ensemble/ecrire` · `/ensemble/ecrire/:id` | Qu'as-tu reçu ? (nouvelle page, ou correction) |
| `/ensemble/cahier` | Le cahier |
| `/ensemble/projets` · `/ensemble/projet/:id` | Projets |
| `/ensemble/parcours` · `/ensemble/exauce/:id` | Parcours, un exaucement |

## Aujourd'hui
- La date et l'heure ; « Ce soir, avec X » (« Aujourd'hui, avec X » avant 17 h) si quelqu'un a ce jour pour rendez-vous, sinon « Prier ensemble. ».
- **La ronde** : au centre le nombre de sujets à porter (toucher : préparer la prière) ; autour, jusqu'à six personnes (toucher : sa page). Un point rouge sur la personne attendue aujourd'hui, un trait vers celles que les sujets concernent.
- Jusqu'à trois lignes : les sujets à porter et les projets « N jours » en cours. Liens « Tout ce qu'on porte », « + Un sujet », « + Quelqu'un ».
- Bouton noir **Prier maintenant**. Une prière en cours propose « Reprendre la prière » et « Terminer ».
- Les sujets à porter : ouverts et pas encore priés aujourd'hui ; d'abord ceux de la personne attendue, puis l'échéance la plus proche, puis les plus anciennement priés.

## Préparer, puis prier en direct
- **La feuille** : qui est là (puces, ou un prénom à ajouter), ce qu'on porte (sujets et projets « N jours », cochés d'avance, ou un nouveau sujet), la durée d'un tour (3, 5, 10 min ou sans minuteur), « Commencer ».
- **Tours** : un par sujet, menés tour à tour par « Toi », chaque personne présente, puis « Ensemble ». Sans personne nommée : « Ensemble ». Sans sujet : un seul tour libre.
- L'écran : le minuteur du tour (au-delà de zéro, il compte « + »), le sujet en grand, son point, les présents, Matthieu 18:20, « Tour suivant », « Amen · noter ce qu'on a reçu ». **Pause** arrête le temps ; **×** met en pause et garde la prière (elle survit au rechargement).
- **Amen** : les sujets des tours atteints sont marqués priés ce jour, les projets « N jours » atteints avancent, et le temps (hors pauses) s'enregistre au point **PWO**, **une seule fois par séance**. Moins de 30 secondes : rien n'est noté. Si le point PWO n'est pas relié, la séance est gardée et « Noter le temps » est proposé ensuite.
- Le chrono est propre à cette prière (il n'est pas celui de l'onglet Jour).

## Qu'as-tu reçu ? et le cahier
- Genre (Parole, Pensée, Image, Réponse), la page, « Pour » (un sujet), « Garder dans le cahier ». Pour dicter : le micro du clavier de l'iPhone.
- Après une prière : le temps ensemble, corrigeable en minutes (avertissement au-delà de 4 h).
- Une **Réponse** reliée à un sujet le marque exaucé et ouvre son écran (le texte devient la réponse).
- Cahier : « N pages en AAAA », filtres Tout, Reçu (Parole et Image), Réponses, Pensées ; la dernière page en carte, les autres en lignes. Toucher une page : la corriger ou la supprimer. Les pages sont numérotées dans l'ordre d'écriture.

## Personnes et sujets
- Personne : prénom ; jour de rendez-vous (facultatif) ; numéro WhatsApp (facultatif).
- Sa page : un anneau des **8 derniers rendez-vous** (ou 8 dernières semaines) priés ensemble, plus celui en cours en rouge ; ses sujets (« J−7 » avant une échéance, « Nouveau » jamais prié, sinon le nombre de jours portés) ; **Ta promesse** (petites choses à cocher) ; « Inviter » (message) ; « Prier avec X ».
- Sujet : quoi, un point précis, pour qui, une échéance ; « Il a répondu » ; modifier ; supprimer.
- Supprimer une personne la retire des sujets et des projets ; les sujets et les séances restent.

## Projets (« Prier jusqu'au bout »)
Anneaux concentriques des projets en cours, nombre de personnes engagées, puis la liste ; les projets terminés en dessous.

| Sorte | Contenu | Avancement |
|---|---|---|
| **N jours** | 2 à 100 jours (7, 21, 40 proposés), avec qui, groupe | un jour par jour prié (jamais deux le même jour, un jour manqué ne fait pas reculer) ; chemin en serpent ; « J'ai prié aujourd'hui » ; **signes** notés (jour, qui, quoi) |
| **Chaîne de prière** | un début, 1 à 72 heures | une case par heure : qui la prend, priée ou non |
| **Veille** | un soir, de telle à telle heure, des invités | qui a dit oui |

Chaque projet prépare son message (« Demander avec moi ») et peut se modifier ou se supprimer.

## Exaucé et parcours
- **Exaucé** : le nombre de jours, confié le…, prié N fois à M, oui le… ; la réponse ; Psaume 126:3 ; « Rendre grâce ensemble » (message) ; « Remettre en attente ».
- **Parcours** : l'année en 52 rayons (jours priés ensemble par semaine, semaine en cours en rouge), un point par exaucement ; vues « Exaucées » et « Jours priés » ; sujets portés, personnes, jours de suite ; le dernier exaucement ; « Relire mes réponses » ; les temps à plusieurs, supprimables (le temps quitte alors le point PWO).

## Fiches
`ensemble:personne:<id>`, `ensemble:sujet:<id>`, `ensemble:seance:<id>`, `ensemble:page:<id>`, `ensemble:projet:<id>`, `ensemble:reglages`. La prière en cours reste sur l'appareil (`luther-life:ensemble:direct`).
