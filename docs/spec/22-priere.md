# §22 — Prier (le temps de prière seul)

Application de la suite (§20) à l'adresse `/priere`. Point du rapport **PA**, mesure `temps`. Fiches `priere:`.
Référence visuelle : maquette « Prier, seul devant Dieu » (Le Signet, nuit par défaut et jour). L'application démarre vide : aucun nom ni chiffre d'exemple.

## Navigation
Onglets : **Aujourd'hui · Projets · Cahier · Parcours**. Le Cahier a quatre vues : Mercis, Sujets, Personnes, Psaumes.

| Adresse | Écran |
|---|---|
| `/priere` | Aujourd'hui |
| `/priere/seance` | La prière guidée |
| `/priere/grace` · `/priere/difficile` · `/priere/eux/:id` | Une grâce · Je n'ai pas envie · Prier avec eux |
| `/priere/cahier` · `/sujets` · `/personnes` · `/psaumes/:jour` · `/exauce/:id` | Le Cahier |
| `/priere/projets` · `/priere/projet/:id` | Projets |
| `/priere/parcours` · `/journee/:jour` · `/temps-fait` · `/reglages` | Parcours |

Les anciennes adresses (`jusquici`, `psaume`, `p/…`, `temps`) mènent à leur remplaçant.

## Aujourd'hui
- Le **ciel** : un point par grâce de l'année, le nombre au centre.
- « Ta prière · N min » : les cinq moments et leur durée ; toucher un moment le prie **seul** ; « Régler ».
- « À porter aujourd'hui » : les sujets et personnes qui attendent.
- « Hier, tu as dit » : la décision (ou ce qui a été entendu) du dernier temps, à cocher quand c'est fait. Elle reste tant qu'elle n'est pas faite ; faite, elle disparaît le lendemain.
- « + Une grâce », « Je n'ai pas envie », bouton **Prier · N min**.

## La prière guidée
**Louange → Repentance → Merci → Demandes → Attente → Amen → Ton psaume.** Chaque moment peut aussi se prier seul (puis Amen).
- **Le chrono est celui du point PA** de Luther Life (même session que dans l'onglet Jour) : il survit au rechargement et à la fermeture.
- Chaque moment a son **décompte** ; à la fin, on passe au suivant (pas pendant qu'on écrit ; le dernier moment attend). La barre en haut permet de **passer** d'un moment à l'autre. « Son doux » à chaque passage (réglable).
- Quand le bouton principal fait un geste (pardon, « J'ai prié »), « Passer ce moment » reste proposé.
- **Pause** : le temps ne compte plus ; « Reprendre » ou « Terminer maintenant ». **Fermer** met en pause et garde la séance ; l'accueil propose « Reprendre la prière » ou « Terminer ».
- Louange : un nom de Dieu (Saint, Père, Rocher, Berger, Roi) et son verset.
- Repentance : « Dis-Lui. » La confession n'est **jamais enregistrée** (ni sur l'appareil, ni sur le serveur). « Recevoir le pardon ».
- Merci : trois invitations à cocher (Tu es bon, fidèle, patient) et « Merci pour… ». Chaque merci entre dans le psaume du jour.
- Demandes : les sujets et les personnes qui attendent, un à un, « J'ai prié » ; « Il a répondu » (sujet) ; ajouter un sujet.
- Attente : le décompte en grand, l'aube, « Éteindre l'écran » (automatique si réglé), « J'entends… ».
- **Amen** : le chrono s'arrête. Minutes (corrigeables), « J'ai dit » (mercis, demandes), « J'ai entendu », « Je vais obéir », « Enregistrer N min », « Reprendre », « Ne pas enregistrer » (deux appuis ; les mercis et les demandes déjà écrits restent). Au-delà de 4 h, on prévient que le chrono est peut-être resté lancé.
- **Ton psaume** : les mercis du jour, chacun suivi du refrain du Psaume 136 ; « À voix haute » (une ligne par écran).

## Une grâce, jour difficile, avec eux
- Une grâce : « Merci pour… » ; Aujourd'hui, Une personne, D'avance ; proposition tirée de la méditation RDQD du jour ou de la veille (lecture seule).
- Je n'ai pas envie : Habacuc 3:17-18, une seule chose ; « Juste là » (chrono) ou « La Lui dire » ; « Amen » propose d'enregistrer le temps.
- Prier avec eux : dix prières de la Bible, un début de phrase, « Ajouter à mon psaume ».

## Le Cahier
- **Mercis** : le dernier jour écrit (heure, texte) ; toucher une ligne pour la corriger ou la retirer ; dernière réponse de Dieu ; « Prier avec eux ».
- **Sujets** : texte, pour qui (moi ou une personne), rythme (chaque jour, chaque semaine, une fois), jours portés ; « J'ai prié » (une fois par jour), « Il a répondu », modifier, supprimer.
- **Personnes** : prénom, cercle, ce que je demande, nombre de fois priées.
- **Psaumes** : un par jour, à relire, copier, prier à voix haute.
- **Il a répondu** : la chaîne des jours jusqu'à la réponse ; date et « comment » corrigeables ; retour « encore en attente » ; « Revenir remercier » ajoute une ligne au psaume.

## Projets
- Un nom, une durée (7, 21, 40, 90 jours), un mode (Merci, Louange, Demandes, Attente).
- Le **jour** courant = jours priés + 1 : un jour manqué ne fait rien perdre. Un jour est prié dès qu'une séance enregistrée contient le moment du projet ; on peut aussi toucher un jour du chemin pour le cocher ou le décocher.
- « Prier le jour N » ouvre le moment du projet.

## Parcours
- L'année en rayons (un par jour, longueur = temps), le total « seul avec Lui », la part de chaque moment (séances guidées), cette semaine, grâces, réponses.
- **Une journée** : les temps sur un cadran de 24 h, ce que j'ai dit, entendu, décidé (les deux derniers corrigeables) ; « Retirer » (deux appuis) efface un temps noté par erreur, aussi au point PA.
- **Un temps déjà fait** : minutes (± 5, ou saisie directe), aujourd'hui, hier ou une date passée, moment.
- **Réglages** : durée de chaque moment (0 = on le saute), son doux, écran noir pendant l'attente.

## Textes bibliques
Les passages affichés sont ceux de la maquette, en **Louis Segond 1910**, écrits dans `apps/priere/contenu.ts`.

## Données
| Fiche | Contenu |
|---|---|
| `priere:sujet:<id>` | texte, date, jours portés, exaucement (date, comment), *qui*, *rythme* |
| `priere:personne:<id>` | prénom, cercle, ce que je demande, jours portés |
| `priere:psaume:<jour>` | les lignes (mercis) du jour, avec *l'heure* |
| `priere:seance:<id>` | jour, heure, durée, secondes par moment, mercis, demandes, entendu, obéir, fait le |
| `priere:projet:<id>` | nom, durée, mode, jours priés |
| `priere:reglages` | durées, son, écran noir |

Les champs en italique sont nouveaux et facultatifs : les fiches déjà écrites restent lisibles telles quelles. La séance en cours est gardée sur l'appareil.

## Pas fait
Rappels de prière (ils demandent un travail côté serveur), dictée intégrée (le clavier de l'iPhone la fait).
