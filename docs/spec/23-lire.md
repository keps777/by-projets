# §23 — Dévorer (`/lire`) : la littérature chrétienne

**Demande de Luther (2 janv. 2027) :** « Il y a beaucoup de choses superflues dans Dévorer. Je lis et je dois simplement suivre mes projets et noter quelques choses quand nécessaire avec images, photos etc. »

Trois gestes, rien d'autre : **suivre mes projets**, **lire** (ou dire ma page), **noter** (texte et photos). Point du rapport : **CL**. Thème « Le Signet » (§20). Deux onglets : **Mes lectures** et **Mes notes**.

## Données (aucune table ni migration)

- **Livres et pages** : ceux de Luther Life. `points_rapport.livres` du point CL (titre, auteur, total, départ, actif) ; les pages lues sont des valeurs `livre:<id>` des saisies du projet. Page atteinte = départ + lectures. Une séance écrit une saisie `minuteur` (`temps` + `livre:<id>`), **comme Rapports** ; les corrections propres à un sous-projet sont ignorées, comme dans le rapport.
- **Fiches** (notes cachées, préfixe `lire:`) : `lire:livre:<id>` ; `lire:souhait:<id>` (livre à lire : il n'entre au rapport qu'une fois commencé) ; `lire:note:<id>` (texte, livre, page, `photos`) ; `lire:projet:<id>`.
- **Photos** : table des médias du Carnet (`image`). Le ménage des médias garde aussi les photos citées par une fiche d'application (`mediasCites`), sinon elles disparaîtraient après 24 h.
- **Appareil** : le chrono est celui du point CL (partagé avec Rapports, il survit au rechargement) ; `lire:seance` retient le livre ouvert.

## Écrans

1. **Mes lectures** (`/lire`) : « Aujourd'hui : N pages · X » ; **Mes projets** (barre d'avancement, « + Nouveau projet ») ; **Je lis** (une carte par livre : page, barre, *Lire*, *Ma page*, *Noter*) ; repliés : Livres finis, Mis de côté, À lire. En bas : *Ajouter un livre* (et *Revenir à la séance* quand le chrono tourne).
2. **Séance** (`/lire/seance`) : cadran, *Pause*, *J'ai fini*, *Noter (texte ou photo)*, les notes de la séance, annuler (les notes restent).
3. **Fin de séance** : page atteinte, minutes corrigeables → *C'est ma page*, retour à Mes lectures.
4. **Noter** (`/lire/noter?livre=`) : un texte et/ou des photos (« + Photo ou image »), livre et page facultatifs → *Garder*.
5. **Mes notes** (`/lire/notes`) : les notes avec leurs vignettes, recherche au-delà de 5 ; toucher une note : corriger le texte, la page, les photos, ou la supprimer.
6. **Ma page** (volet, depuis une carte ou un projet) : page, total, titre, auteur, *J'ai fini ce livre*, *Mettre de côté* / *Reprendre ce livre*.
7. **Ajouter** (titre, auteur, total, déjà lu), **Nouveau projet** et **Projet** (chemin des livres, objectif, « Ma page dans … »).

Anciennes adresses : carnet, relire et cahier mènent à Mes notes ; livres, fiche, synthèse, enseigner, projets, parcours, moi et règle mènent à Mes lectures.

## Retiré le 2 janv. 2027

Calendrier du mois et complétude, bibliothèque, fiche page par page, synthèse, « enseigne-le », relecture espacée, types de notes et fils, parcours, règle du lecteur. **Les données restent** (rien n'est effacé) ; les écrans sont dans l'historique Git (avant ce changement : `ae01b61`).

## Code

`app/src/apps/lire/` : `logique.ts`, `memoire.ts`, `vues.ts`, `formes.ts` (calculs purs), `depot.ts` (lecture / écriture), `seance.svelte.ts`, `pages/`, `composants/`. Tests : `logique.test.ts`, `vues.test.ts`, `depot.test.ts`, `app/e2e/lire.spec.ts`.

## L'objectif d'un projet (demandes de Luther, 2 janv. 2027)

« Un nombre · de **livres**, **pages** ou **minutes** · par **jour**, **semaine**, **mois** ou **an** · sur 1 période ou plus » : 5 livres par semaine, 30 minutes par jour, 1 livre toutes les 2 semaines. Les périodes partent de la date de début. Jusqu'à 520 livres par projet.

- **En livres** : chaque place a la période où la finir (5 par semaine : cinq livres partagent la même). Fin du projet et retard comme avant.
- **En pages ou en minutes** : aucune échéance sur les livres ; la page du projet et la liste disent la période en cours (fait / objectif). Pages : celles des livres du projet (toutes tant qu'aucun n'est choisi). Minutes : tout le temps lu. 
- Les anciens projets gardent leur rythme (un livre toutes les `semaines` semaines).

