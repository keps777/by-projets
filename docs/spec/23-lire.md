# §23 — Dévorer (`/lire`) : la littérature chrétienne

But : être un modèle de lecteur. Reprendre son livre en un geste, lire, garder, retenir, enseigner. Point du rapport : **CL**. Thème « Le Signet » (§20), un verbe par écran.

## Données (aucune table ni migration)

- **Livres et pages** : ceux de Luther Life. `points_rapport.livres` du point CL (titre, auteur, total, départ, actif) ; les pages lues sont des valeurs `livre:<id>` des saisies du projet. Page atteinte = départ + lectures. Une séance écrit une saisie `minuteur` (`temps` + `livre:<id>`), **comme Rapports** ; les corrections propres à un sous-projet sont ignorées, comme dans le rapport.
- **Fiches** (notes cachées, préfixe `lire:`) : `lire:livre:<id>` (pourquoi, à relire, prêt, synthèse, lecture précédente, jour de fin) ; `lire:souhait:<id>` (livre à lire : il n'entre au rapport qu'une fois commencé) ; `lire:note:<id>` ; `lire:projet:<id>` ; `lire:regle`.
- **Appareil** : le chrono est celui du point CL (partagé avec Rapports, il survit au rechargement) ; `lire:seance` retient le livre ouvert, `lire:choisi` le livre choisi à l'accueil.

## Écrans (onglets Aujourd'hui · Projets · Cahier · Parcours)

Référence visuelle : maquette « Lire » (11 écrans). Objets dessinés au trait (livre en volume, étagères de dos, cadran, pile), aucune couleur d'accent ; le rouge dit « tu es ici ». Aucun ruban en haut de page : le signet est sur les objets.

1. **Aujourd'hui** (`/lire`) : la journée, ce qui est fait aujourd'hui par projet, le mois (voir « L'accueil » plus bas), puis mon livre. Boutons *Reprendre page N* (le chrono part aussitôt ; *Commencer à lire* avant la première page ; avec plusieurs livres ouverts, le titre sur une seconde ligne) et *Noter*.
2. **Séance** (`/lire/seance`) : cadran de 60 graduations (la durée de la règle ; sans règle, une graduation par minute), page en cours, livre ouvert, la dernière question notée sur ce livre, les 4 boutons de note, les notes de la séance. *J'ai fini* et *Pause* (non comptée). Annuler garde les notes. Un chrono CL lancé depuis Rapports demande seulement quel livre.
3. **Noter** (`/lire/noter?type=&livre=`) : « Garde-la. » : type, texte sur une carte, livre et page, **fil** (un thème libre qui relie des notes entre livres, ajouté avec +), rappel « revient demain ».
4. **Fin de séance** : « Jusqu'où ? » : page atteinte (− / + ; au moins la dernière page notée), bloc du livre avec le signet, pages lues, minutes corrigeables, pages restantes, un pas à vivre facultatif → *C'est ma page* (ouvre la fiche).
5. **Fiche** (`/lire/livre/<id>`) : couverture, pourcentage, fin prévue, temps passé ; le livre page par page (une case par page, ou par groupe de pages au-delà de 66 ; case blanche = notée, rouge = prochaine page ; toucher une case : ses notes, ou en prendre une) ; 14 jours et pages à l'heure ; pourquoi je le lis ; synthèse et enseignement ; notes ; corriger page / titre / auteur / total (une page en moins est retirée des dernières lectures), prêter / rendu, mettre de côté / reprendre, à relire, relire (nouveau suivi, les anciens rapports ne bougent pas), marquer fini (total inconnu).
6. **Bibliothèque** (`/lire/livres`) : « N livres chez toi » ; Tous (étagères « En cours et à lire » et « Finis en <année> », finis avant, prêts avec *Rendu ?*, à relire), À lire, Finis, À relire, Prêtés ; recherche au-delà de 8. **Ajouter** (catalogue proposé, sans doublon) : je le lis, à lire plus tard, déjà lu.
7. **Enseigne-le** (`/lire/enseigner/<id>`) : la roue des cinq minutes (question, idée, 3 points, parole, ton pas), la phrase, trois idées, l'acte, à qui, relecture ; *Répéter* (la partie en cours passe au rouge) et *Partager* ; le plan minuté. **Synthèse** (`/lire/synthese/<id>`) : une phrase, trois idées, un acte (devient un pas à vivre), à qui l'enseigner, relecture dans 30 jours.
8. **Cahier** (`/lire/cahier`) : « N à relire » : la note à revoir sur une pile de cartes, les marches 1, 3, 7, 14, 30, 90, 180 jours, *Je m'en souviens* / *Demain* (repart du début) ; synthèses à relire dans la même pile. Filtres par type, livre, fil et mots ; liste des fils.
9. **Projets** (`/lire/projets`) : le défi en vedette (semaine k sur n, une étagère numérotée : lu, en cours, à venir), les autres projets avec leur anneau, la règle « minutes par jour ». **Projet** : chemin des livres, jours restants, jours par livre, à l'heure ou en retard, *Lire ce livre*. **Nouveau** : nom, but, nombre de livres, **objectif libre**, date de début (voir « L'objectif d'un projet »).
10. **Parcours** (`/lire/parcours`) : « N livres lus » : la pile des livres finis dans l'année, pages, temps, pages à l'heure, série, pas vécus, 52 semaines (blanc : 4 jours lus ou plus ; gris : 1 à 3 ; rouge : cette semaine), jours lus, notes, pages des 12 dernières semaines, **règle du lecteur** (minutes par jour, livres par an avec avance ou retard, moment, principes) ; en décembre, *Choisir mon cap* de l'année suivante sans toucher à l'objectif en cours.

Anciennes adresses : `/lire/carnet` et `/lire/relire` mènent au cahier, `/lire/moi` au parcours.

## L'accueil

Mêmes blocs que « Prier » (§22, `apps/commun/accueil/`). Titre « Aujourd'hui » gardé pour les lecteurs d'écran ; la date en tête. Dans cet ordre :

1. **La journée** : en très grand, la mesure de l'objectif du jour (temps ou pages), « sur 30 min », la barre, « Reste… » ou « ✓ Objectif atteint » ; en pied, l'autre mesure et la semaine depuis lundi. **Objectif du jour** : les minutes par jour de la règle du lecteur ; sans elles, le plus grand sous-projet Luther Life « par jour » en temps, sinon en pages. Sans objectif : le temps lu, sinon les pages. Le temps du chrono en cours compte. Toucher : la règle (ou le sous-projet qui donne l'objectif).
2. **Fait aujourd'hui**, une ligne par projet, la valeur du jour à droite :
   - la règle « N minutes par jour » (temps lu, série de jours) ;
   - chaque **projet de lecture** non accompli (ou lu aujourd'hui) : pages lues aujourd'hui dans ses livres, le livre du moment et sa page, « en retard » le cas échéant ;
   - chaque **sous-projet Luther Life** en cours du projet relié au point CL (sa métrique pilote) ;
   - chaque livre lu aujourd'hui hors de tout projet (« Hors projet »).
3. **Le mois** : un calendrier (mois passés avec ‹) ; chaque case dit la mesure du jour (celle de l'objectif, sinon le temps, sinon les pages) ; case pleine : objectif atteint (ou jour lu, sans objectif). En tête, le total du mois, l'autre total et les jours lus. Toucher un jour : ce qui a été lu ce jour-là, sous le calendrier. Puis la **complétude de chaque projet** sur le mois :
   - projet de lecture : les livres **attendus** à la fin de ce mois (créneaux qui se terminent dans le mois, retards des mois d'avant, livres finis en avance pendant le mois). Chaque livre compte pour la part de ses pages atteinte à la fin du mois (fini : 100 % ; total inconnu ou livre non choisi : 0). Un livre fini avant le mois n'est plus compté. Aucun attendu : « — » et la date du prochain ;
   - règle : temps lu sur (minutes × jours du mois) ; un mois passé sans aucune lecture ne la montre pas (la règle n'a pas de date de début) ;
   - sous-projet Luther Life : le même calcul que Luther Life (§5), arrondi vers le bas.

Dessous : **mon livre** (« Reprends page N. », le volume, la réglette, « 33 min et c'est ton 15ᵉ livre », fin prévue), le pas à vivre (✓), la synthèse à faire, le cahier, la bibliothèque, les autres livres en cours.

Rien n'est inventé : sans objectif, sans projet ou sans lecture, l'écran le dit. Calculs dans `apps/lire/mois.ts` et `apps/lire/mois-projets.ts` (testés).

## Compatibilité des fiches

Les fiches existantes restent lisibles telles quelles. Deux champs seulement s'ajoutent, facultatifs : `fil` sur une note, `caps` (objectif de livres par année) sur la règle.

## Hors de cette version

Cercle de lecture, lecteur de PDF, lecture du code-barres, dictée et photo de page, versets rattachés aux fils, rappels de lecture.

## Code

`app/src/apps/lire/` : `logique.ts`, `memoire.ts`, `vues.ts`, `formes.ts`, `mois.ts`, `mois-projets.ts` (calculs purs), `objectifs-ll.ts` (sous-projets Luther Life du point CL), `depot.ts` (lecture / écriture), `seance.svelte.ts`, `pages/`, `composants/`. Tests : `logique.test.ts`, `depot.test.ts`, `app/e2e/lire.spec.ts`.

## L'objectif d'un projet (demandes de Luther, 2 janv. 2027)

« Un nombre · de **livres**, **pages** ou **minutes** · par **jour**, **semaine**, **mois** ou **an** · sur 1 période ou plus » : 5 livres par semaine, 30 minutes par jour, 1 livre toutes les 2 semaines. Les périodes partent de la date de début. Jusqu'à 520 livres par projet.

- **En livres** : chaque place a la période où la finir (5 par semaine : cinq livres partagent la même). Fin du projet, retard et complétude du mois comme avant.
- **En pages ou en minutes** : aucune échéance sur les livres ; la page du projet, la liste et « Fait aujourd'hui » disent la période en cours (fait / objectif). Pages : celles des livres du projet (toutes tant qu'aucun n'est choisi). Minutes : tout le temps lu. Complétude du mois : lu dans le mois sur la part de l'objectif qui revient à ce mois.
- Les anciens projets gardent leur rythme (un livre toutes les `semaines` semaines).

