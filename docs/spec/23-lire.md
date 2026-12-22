# §23 — Dévorer (`/lire`) : la littérature chrétienne

But : être un modèle de lecteur. Reprendre son livre en un geste, lire, garder, retenir, enseigner. Point du rapport : **CL**. Thème « Le Signet » (§20), un verbe par écran.

## Données (aucune table ni migration)

- **Livres et pages** : ceux de Luther Life. `points_rapport.livres` du point CL (titre, auteur, total, départ, actif) ; les pages lues sont des valeurs `livre:<id>` des saisies du projet. Page atteinte = départ + lectures. Une séance écrit une saisie `minuteur` (`temps` + `livre:<id>`), **comme Rapports** ; les corrections propres à un sous-projet sont ignorées, comme dans le rapport.
- **Fiches** (notes cachées, préfixe `lire:`) : `lire:livre:<id>` (pourquoi, à relire, prêt, synthèse, lecture précédente, jour de fin) ; `lire:souhait:<id>` (livre à lire : il n'entre au rapport qu'une fois commencé) ; `lire:note:<id>` ; `lire:projet:<id>` ; `lire:regle`.
- **Appareil** : le chrono est celui du point CL (partagé avec Rapports, il survit au rechargement) ; `lire:seance` retient le livre ouvert, `lire:choisi` le livre choisi à l'accueil.

## Écrans (onglets Aujourd'hui · Projets · Cahier · Parcours)

Référence visuelle : maquette « Lire » (11 écrans). Objets dessinés au trait (livre en volume, étagères de dos, cadran, pile), aucune couleur d'accent ; le rouge dit « tu es ici ». Aucun ruban en haut de page : le signet est sur les objets.

1. **Aujourd'hui** (`/lire`) : la date, « Reprends page N. », le livre en volume (toucher : sa fiche), la réglette des pages, « 33 min et c'est ton 15ᵉ livre de 2026 » (temps restant à ta vitesse ; sinon pages restantes), fin prévue et minutes lues aujourd'hui. Cartes : le pas à vivre (✓ = vécu), le cahier (notes à relire), la synthèse à faire, la bibliothèque (« 3 ouverts · 14 finis »), les autres livres en cours. Boutons *Commencer à lire* (le chrono part aussitôt) et *Noter*.
2. **Séance** (`/lire/seance`) : cadran de 60 graduations (la durée de la règle ; sans règle, une graduation par minute), page en cours, livre ouvert, la dernière question notée sur ce livre, les 4 boutons de note, les notes de la séance. *J'ai fini* et *Pause* (non comptée). Annuler garde les notes. Un chrono CL lancé depuis Rapports demande seulement quel livre.
3. **Noter** (`/lire/noter?type=&livre=`) : « Garde-la. » : type, texte sur une carte, livre et page, **fil** (un thème libre qui relie des notes entre livres, ajouté avec +), rappel « revient demain ».
4. **Fin de séance** : « Jusqu'où ? » : page atteinte (− / + ; au moins la dernière page notée), bloc du livre avec le signet, pages lues, minutes corrigeables, pages restantes, un pas à vivre facultatif → *C'est ma page* (ouvre la fiche).
5. **Fiche** (`/lire/livre/<id>`) : couverture, pourcentage, fin prévue, temps passé ; le livre page par page (une case par page, ou par groupe de pages au-delà de 66 ; case blanche = notée, rouge = prochaine page ; toucher une case : ses notes, ou en prendre une) ; 14 jours et pages à l'heure ; pourquoi je le lis ; synthèse et enseignement ; notes ; corriger page / titre / auteur / total (une page en moins est retirée des dernières lectures), prêter / rendu, mettre de côté / reprendre, à relire, relire (nouveau suivi, les anciens rapports ne bougent pas), marquer fini (total inconnu).
6. **Bibliothèque** (`/lire/livres`) : « N livres chez toi » ; Tous (étagères « En cours et à lire » et « Finis en <année> », finis avant, prêts avec *Rendu ?*, à relire), À lire, Finis, À relire, Prêtés ; recherche au-delà de 8. **Ajouter** (catalogue proposé, sans doublon) : je le lis, à lire plus tard, déjà lu.
7. **Enseigne-le** (`/lire/enseigner/<id>`) : la roue des cinq minutes (question, idée, 3 points, parole, ton pas), la phrase, trois idées, l'acte, à qui, relecture ; *Répéter* (la partie en cours passe au rouge) et *Partager* ; le plan minuté. **Synthèse** (`/lire/synthese/<id>`) : une phrase, trois idées, un acte (devient un pas à vivre), à qui l'enseigner, relecture dans 30 jours.
8. **Cahier** (`/lire/cahier`) : « N à relire » : la note à revoir sur une pile de cartes, les marches 1, 3, 7, 14, 30, 90, 180 jours, *Je m'en souviens* / *Demain* (repart du début) ; synthèses à relire dans la même pile. Filtres par type, livre, fil et mots ; liste des fils.
9. **Projets** (`/lire/projets`) : le défi en vedette (semaine k sur n, une étagère numérotée : lu, en cours, à venir), les autres projets avec leur anneau, la règle « minutes par jour ». **Projet** : chemin des livres, jours restants, jours par livre, à l'heure ou en retard, *Lire ce livre*. **Nouveau** : nom, but, nombre de livres, un livre toutes les 1, 2 ou 4 semaines, date de début.
10. **Parcours** (`/lire/parcours`) : « N livres lus » : la pile des livres finis dans l'année, pages, temps, pages à l'heure, série, pas vécus, 52 semaines (blanc : 4 jours lus ou plus ; gris : 1 à 3 ; rouge : cette semaine), jours lus, notes, pages des 12 dernières semaines, **règle du lecteur** (minutes par jour, livres par an avec avance ou retard, moment, principes) ; en décembre, *Choisir mon cap* de l'année suivante sans toucher à l'objectif en cours.

Anciennes adresses : `/lire/carnet` et `/lire/relire` mènent au cahier, `/lire/moi` au parcours.

## Compatibilité des fiches

Les fiches existantes restent lisibles telles quelles. Deux champs seulement s'ajoutent, facultatifs : `fil` sur une note, `caps` (objectif de livres par année) sur la règle.

## Hors de cette version

Cercle de lecture, lecteur de PDF, lecture du code-barres, dictée et photo de page, versets rattachés aux fils, rappels de lecture.

## Code

`app/src/apps/lire/` : `logique.ts`, `memoire.ts`, `vues.ts`, `formes.ts` (calculs purs), `depot.ts` (lecture / écriture), `seance.svelte.ts`, `pages/`, `composants/`. Tests : `logique.test.ts`, `depot.test.ts`, `app/e2e/lire.spec.ts`.
