# §22 — Prier (le temps de prière seul)

Application de la suite (§20) à l'adresse `/priere`. Point du rapport **PA**, mesure `temps`. Fiches `priere:`.
Référence visuelle : maquette « Prier, seul devant Dieu » (Le Signet, nuit par défaut et jour). L'application démarre vide : aucun nom ni chiffre d'exemple.

## Navigation
Onglets : **Aujourd'hui · Bulletins · Projets · Cahier · Parcours**. Le Cahier a quatre vues : Mercis, Sujets, Personnes, Psaumes.

| Adresse | Écran |
|---|---|
| `/priere` | Aujourd'hui |
| `/priere/chrono` | Le chrono libre, avec ses onglets de prière |
| `/priere/seance` | La prière guidée |
| `/priere/bulletins` · `/priere/bulletin/:id` | Les thèmes et leurs bulletins (onglet « Thèmes ») |
| `/priere/grace` · `/priere/difficile` · `/priere/eux/:id` | Une grâce · Je n'ai pas envie · Prier avec eux |
| `/priere/cahier` · `/sujets` · `/personnes` · `/psaumes/:jour` · `/exauce/:id` | Le Cahier |
| `/priere/projets` · `/priere/projet/:id` | Projets |
| `/priere/parcours` · `/journee/:jour` · `/temps-fait` · `/reglages` | Parcours |

Les anciennes adresses (`jusquici`, `psaume`, `p/…`, `temps`) mènent à leur remplaçant.

## Aujourd'hui
Dans cet ordre :
- **Mon temps**, d'un coup d'œil : aujourd'hui en grand, la semaine (depuis lundi), le mois, les sept derniers jours en barres ; le trait de l'**objectif du jour** s'il existe. Le chrono en cours compte. La carte mène au Parcours et dit que le temps est noté au compte-rendu (point PA).
- Les **objectifs** en cours (deux au plus), avec leur barre ; mène à Projets.
- Les **bulletins** et leur avancement du jour (ou l'invitation à coller le premier).
- « Ta prière · N min » : les cinq moments et leur durée ; toucher un moment le prie **seul** ; « Régler » ; bouton **Prier · N min** (la prière guidée).
- « À porter aujourd'hui » : les sujets et personnes qui attendent.
- « Hier, tu as dit » : la décision (ou ce qui a été entendu) du dernier temps, à cocher quand c'est fait. Elle reste tant qu'elle n'est pas faite ; faite, elle disparaît le lendemain.
- Le **ciel** : un point par grâce de l'année, le nombre au centre.
- « + Une grâce », « Je n'ai pas envie ».

Le bouton noir du bas est **Lancer le chrono** : un seul geste. Si un temps court déjà, il y ramène (« Revenir au chrono », « Revenir à la prière ») ; un temps arrêté et jamais noté propose « Enregistrer mon temps ».

## Le chrono libre et ses onglets
- Le total en grand. Le chrono est **celui du point PA** (un seul à la fois, le même que dans l'onglet Jour de Luther Life) ; il survit au rechargement ; « Fermer » le laisse courir.
- Des **onglets en tuiles** : Louange, Repentance, Merci, Demandes, Attente, puis un par bulletin. Toucher une tuile la rend active : elle **se remplit** (encre qui monte, repère rouge « en prière »), son temps s'affiche ; les autres gardent le leur. La jauge d'un moment suit sa durée réglée, celle d'un bulletin ses points priés.
- Sous les tuiles, le contenu de l'onglet actif : un nom de Dieu (Louange) ; « Dis-Lui » (Repentance, rien n'est écrit) ; « Merci pour… » (Merci, va au psaume du jour) ; les sujets et personnes qui attendent, à cocher (Demandes) ; « J'entends… » (Attente) ; les points du bulletin à cocher.
- **Pause** (le temps ne compte plus) puis « Reprendre » ; toucher une tuile reprend aussi.
- **Amen** : bilan avec les minutes corrigeables, le détail par onglet, les sujets priés, « J'ai entendu », « Je vais obéir » ; « Enregistrer N min », « Reprendre », « Ne pas enregistrer » (deux appuis ; les coches des bulletins restent).
- Un onglet effleuré moins de 30 secondes n'est pas compté dans les moments (il ne fait pas avancer un projet en jours).

## Les thèmes de prière
- Un **thème** est un onglet de prière. Au départ : Louange, Repentance, Merci, Demandes, Attente. On en **ajoute** (un nom suffit, 40 lettres au plus) depuis l'écran Thèmes ou la tuile « + Thème » du chrono, et on **supprime** n'importe lequel (deux appuis).
- Chaque thème, d'origine ou ajouté, reçoit des **bulletins** : ils s'affichent sous son contenu quand il est actif, et le temps compte pour le thème. La tuile montre les sujets priés (« 3/20 »).
- Supprimer un thème ne supprime rien d'autre : ses bulletins restent « sans thème » (leur propre onglet) et le temps déjà prié reste. Un thème d'origine se **remet** d'un toucher (écran Thèmes) ; la prière guidée le saute tant qu'il est retiré, sa durée réglée est gardée.

## Les bulletins de prière
- **Nouveau bulletin** : un titre et un texte collé, un sujet par ligne. Les numéros et les puces (« 1. », « 1) », « - », « • ») sont reconnus ; les lignes de suite restent avec leur sujet ; ce qui précède le premier numéro sert de titre si le titre est vide. L'aperçu dit combien de sujets sont lus.
- Toucher la puce (ou la ligne) dit **« j'ai prié »** pour aujourd'hui ; compteur « 7/20 ». Chaque jour repart de zéro ; les jours passés sont gardés (« Hier : 12/20 »).
- « Prier ce bulletin » lance le chrono sur son onglet (ou y passe s'il court déjà).
- Modifier garde les coches des sujets inchangés. Supprimer : deux appuis.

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
### Objectifs de temps (comme dans Luther Life)
- Un objectif **par jour, par semaine, par mois, ou un total avant une date** (la date est facultative).
- C'est un **vrai sous-projet** du projet relié au point PA, avec une mesure « Temps » (secondes) : il se voit aussi dans Luther Life et se nourrit de la même saisie. Rien n'est saisi deux fois.
- La carte montre le fait, la cible, la barre, ce qui reste et, pour la semaine, le mois ou le total daté, le rythme **par jour** nécessaire. Le chrono en cours compte.
- Modifier le nom ou la cible ; **Archiver** (deux appuis) retire l'objectif sans effacer aucun temps.
- Les sous-projets à temps déjà créés dans Luther Life sur ce projet apparaissent aussi.
- Si le point PA n'est relié à aucun projet, l'écran le dit.

### Défis en jours
- Un nom, une durée (7, 21, 40, 90 jours), un mode (Merci, Louange, Demandes, Attente).
- Le **jour** courant = jours priés + 1 : un jour manqué ne fait rien perdre. Un jour est prié dès qu'une séance enregistrée contient le moment du projet ; on peut aussi toucher un jour du chemin pour le cocher ou le décocher.
- « Prier le jour N » ouvre le moment du projet.

## Parcours
- L'année en rayons (un par jour, longueur = temps), le total « seul avec Lui », la part de chaque moment (séances guidées et chrono libre), cette semaine, grâces, réponses.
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
| `priere:seance:<id>` | jour, heure, durée, secondes par moment, mercis, demandes, entendu, obéir, fait le, *bulletins priés* |
| `priere:bulletin:<id>` | titre, date, sujets (identifiant, texte), coches par jour, *thème* |
| `priere:themes` | thèmes ajoutés (identifiant, nom), moments retirés |
| `priere:projet:<id>` | nom, durée, mode, jours priés |
| `priere:reglages` | durées, son, écran noir |

Les champs en italique sont nouveaux et facultatifs : les fiches déjà écrites restent lisibles telles quelles. La séance guidée et le chrono libre en cours sont gardés sur l'appareil. Les objectifs ne sont pas des fiches : ce sont des sous-projets de Luther Life (aucune table ni colonne de plus).

## Pas fait
Rappels de prière (ils demandent un travail côté serveur), dictée intégrée (le clavier de l'iPhone la fait).
