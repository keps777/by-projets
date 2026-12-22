# §23 — Dévorer (`/lire`) : la littérature chrétienne

But : être un modèle de lecteur. Reprendre son livre en un geste, lire, garder, retenir, enseigner. Point du rapport : **CL**. Thème « Le Signet » (§20), un verbe par écran.

## Données (aucune table ni migration)

- **Livres et pages** : ceux de Luther Life. `points_rapport.livres` du point CL (titre, auteur, total, départ, actif) ; les pages lues sont des valeurs `livre:<id>` des saisies du projet. Page atteinte = départ + lectures. Une séance écrit une saisie `minuteur` (`temps` + `livre:<id>`), **comme Rapports** ; les corrections propres à un sous-projet sont ignorées, comme dans le rapport.
- **Fiches** (notes cachées, préfixe `lire:`) : `lire:livre:<id>` (pourquoi, à relire, prêt, synthèse, lecture précédente, jour de fin) ; `lire:souhait:<id>` (livre à lire : il n'entre au rapport qu'une fois commencé) ; `lire:note:<id>` ; `lire:projet:<id>` ; `lire:regle`.
- **Appareil** : le chrono est celui du point CL (partagé avec Rapports, il survit au rechargement) ; `lire:seance` retient le livre ouvert, `lire:choisi` le livre choisi à l'accueil.

## Écrans (onglets Aujourd'hui · Livres · Projets · Carnet · Moi)

1. **Aujourd'hui** : « Reprends page N. », la couverture, la progression, le temps restant et la fin prévue (quand il y a assez de données), les minutes lues aujourd'hui, le pas à vivre en attente, les notes à relire, les autres livres en cours. Bouton : *Commencer à lire* (le chrono part aussitôt).
2. **Séance** : chrono, pause (non comptée), notes de 4 types (Citation, Idée, Question, À vivre) avec leur page. *J'ai fini ma séance* → page atteinte (au moins la dernière page notée), minutes corrigeables, un pas à vivre facultatif → *Terminé*. Annuler garde les notes. Un chrono CL lancé depuis Rapports demande seulement quel livre.
3. **Livres** : En cours (livres actifs du point, non finis), À lire (souhaits et livres mis de côté), Finis, À relire, Prêtés ; recherche au-delà de 8. **Ajouter** (catalogue proposé, sans doublon) : je le lis, à lire plus tard, déjà lu.
4. **Fiche** : progression, rythme sur 14 jours et fin prévue, temps passé, pourquoi, notes, synthèse, enseignement ; corriger page / titre / auteur / total (une page en moins est retirée des dernières lectures), marquer fini (total inconnu), à relire, mettre de côté / reprendre, relire (nouveau suivi, les anciens rapports ne bougent pas), prêter / rendu.
5. **Synthèse** : une phrase, trois idées, un acte (devient un pas à vivre), à qui l'enseigner, relecture dans 30 jours. **Enseigne-le en 5 minutes** : plan minuté tiré de la synthèse et des notes, minuteur de répétition, partage du texte.
6. **Projets de lecture** : nom, but, nombre de livres, un livre toutes les 1, 2 ou 4 semaines, date de début. Chaque place reçoit un livre ; lu, en cours, en retard, à venir ; *Lire ce livre maintenant*.
7. **Carnet** : toutes les notes, filtres par type, livre et mots. **Relecture espacée** : 1, 3, 7, 14, 30, 90 puis 180 jours ; « Revoir demain » repart du début.
8. **Moi** : livres finis, pages, temps, pages par heure, jours lus, série, notes, pas vécus, pages des 12 dernières semaines ; **règle du lecteur** (minutes par jour, livres par an avec avance ou retard, moment, principes).

## Hors de cette version

Cercle de lecture, lecteur de PDF, lecture du code-barres, dictée et photo de page, fils rouges avec versets.

## Code

`app/src/apps/lire/` : `logique.ts` (calculs purs), `depot.ts` (lecture / écriture), `seance.svelte.ts`, `pages/`, `composants/`. Tests : `logique.test.ts`, `depot.test.ts`, `app/e2e/lire.spec.ts`.
