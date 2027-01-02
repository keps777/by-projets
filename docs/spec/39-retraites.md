# §39 — Retraites (`/retraites`)

Mes retraites avec Dieu : je la **prépare**, je la **vis**, je la **clôture**, je la **relis**.
Thème « Le Signet » (§20). Un verbe par écran, gros boutons, peu de texte. Rien ne s'envoie tout seul. Aucune donnée d'exemple.

## 39.1 Écrans

| Adresse | Titre | Ce qu'on y fait | Bouton du bas |
|---|---|---|---|
| `/retraites` | Se retirer | Voir la retraite en cours ou la prochaine, les suivantes, mes engagements ouverts | Revenir à ma retraite · Commencer la retraite · Voir ma retraite · Préparer une retraite |
| `/retraites/preparer` | Choisir, Dire pourquoi, Composer | Trois pas : moment, intention, programme | Continuer, puis Garder cette retraite |
| `/retraites/fiche/<id>` | l'intention | Relire, corriger, supprimer une retraite | Commencer la retraite · Corriger le bilan |
| `/retraites/vivre/<id>` | le verbe du bloc (Prier, Lire, Écouter, Se reposer) | Vivre la retraite | Passer à : … · Terminer la retraite |
| `/retraites/conclure/<id>` | Conclure | Bilan, engagements, temps prié | Clôturer la retraite · Enregistrer le bilan |
| `/retraites/passees` | Relire | Les retraites passées | — |

Onglets (accueil et passées) : « Ma retraite », « Passées ».

## 39.2 Préparer
1. **Choisir** : durée (3 heures, Une journée, 24 heures, ou **Autre durée** écrite à la main en heures et minutes : le programme le plus proche s'étire à cette durée ; 45 min ou moins, un seul bloc de prière), jour (prochain samedi proposé), heure de début.
2. **Dire pourquoi** : intention, lieu, sujets (liste). Tout est facultatif.
3. **Composer** : le programme en blocs (Prière, Bible, Silence, Repos). Chaque bloc : sorte, titre, durée, ordre, retrait ; on peut en ajouter. L'heure de chaque bloc et la fin sont calculées. Au moins un bloc.

Modèles (tous modifiables) :
- **3 heures**, dès 9 h.
- **Une journée** (8 h), de 9 h à 17 h.
- **24 heures**, de 6 h à 6 h le lendemain, aux mêmes repères que la proposition de Luther Life (ouverture à 6 h, repas, bilan, nuit, merci de clôture).

Changer de modèle remplace le programme. En modification, chaque pas s'ouvre seul (« Enregistrer ») et la durée ne se change plus en bloc.

## 39.3 Vivre
- Commencer date la retraite du jour et de l'heure réels. « J'ai commencé par erreur » remet la retraite comme avant.
- Une seule retraite en cours à la fois.
- Le chrono est calculé à partir d'heures enregistrées dans la fiche : il survit au rechargement et à la fermeture.
- Il décompte le bloc ; une fois le temps passé, il compte « + » sans rien faire tout seul. Pause, +10 min, passer à la suite, ou toucher un bloc du programme.
- Selon le bloc : mes sujets (Prière), lien vers la Bible `/ma-bible` (Bible).
- « Ce que je reçois » : des notes datées, rangées avec le nom du bloc ; modifiables et supprimables. Un texte tapé mais non gardé l'est quand on change de bloc.
- « Terminer la retraite » arrête le chrono et ouvre la clôture.

## 39.4 Clôturer
Bilan (« Qu'est-ce que Dieu m'a montré ? »), engagements (cochables ensuite, et visibles sur l'accueil tant qu'ils sont ouverts), temps prié.
Une retraite vécue sans l'application se clôture de la même façon, sans chrono.

**Temps prié → point PA** (comme Prier, §22) : proposé = temps des blocs de prière, chaque bloc plafonné à sa durée prévue ; les minutes se corrigent ; la case se décoche (si déjà noté avec Prier). **Une seule saisie par retraite**, au jour de la retraite ; « Retirer ce temps » l'enlève du rapport. Sans projet relié au point PA, la retraite est clôturée et le temps peut être noté plus tard depuis la fiche.

## 39.5 Suppressions
Retraite, bloc, sujet, note, engagement, temps noté : **deux touches**. Supprimer une retraite ne retire pas le temps déjà noté au rapport.

## 39.6 Lien avec Luther Life
« Me proposer une retraite de 24 h » (écran Projets) pose au Fil des blocs « Retraite · … » ; elle reste inchangée. Quand de tels blocs sont posés à venir et qu'aucune retraite n'est prévue ce jour-là, l'accueil propose de la préparer ici (modèle 24 heures, ce jour). Cette application ne pose rien au Fil.

## 39.7 Données
Aucune table ni migration. Une fiche par retraite, `retraites:r:<id>` (§20) : date, heure, lieu, intention, sujets, blocs, notes, état du chrono, bilan, engagements, identifiant de la saisie au point PA.

## 39.8 Limites de la première version
Pas de notification ni de sonnerie à la fin d'un bloc. Pas de partage ni de retraite à plusieurs. Le programme ne se modifie pas pendant la retraite (on peut prolonger, sauter ou revenir).

## 39.9 L'accueil à la semaine (demande de Luther, 2 janv. 2027)
Le même affichage que Prière et les autres, mais pour la **semaine en cours** (lundi à dimanche). Sans grand titre : « Semaine du 28 déc. au 3 janv. ».
1. **Cette semaine** : le temps en retraite en très grand, l'objectif de la semaine (« sur 3 h », barre, « Reste… » ou « ✓ Objectif atteint » ; sinon « Pas d'objectif de la semaine »), les retraites faites et le total du mois. Dessous, « Objectif par semaine » : Aucun, 1 h, 3 h, 8 h, 24 h, ou un nombre d'heures écrit à la main (fiche `retraites:objectif`). Puis la retraite en cours, sinon la prochaine.
2. **Fait cette semaine** : une ligne par retraite de la semaine.
3. **Le mois** : le calendrier, puis la complétude de l'objectif (les semaines dont le dimanche tombe dans le mois, depuis la semaine où il a été fixé).
Les suivantes, les engagements et la retraite posée dans Luther Life passent dessous.

**Temps compté** : celui du chrono (chaque bloc au plus à sa durée prévue) ; sans chrono, le programme d'une retraite clôturée. Une retraite est comptée au jour de son début. Ce temps n'est pas le temps prié noté au point PA.
