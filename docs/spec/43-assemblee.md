# §43 — Assemblée de maison

> Application de la suite (§20), adresse `/assemblee`, groupe « Making God Known to Others ». Une assemblée de maison qu'on anime ou qu'on fait naître.
> « Ils rompaient le pain dans les maisons » (Actes 2:46, Louis Segond 1910).

## Principes
- **On part de rien** : aucune personne, rencontre, date ni chiffre d'exemple.
- **Privé, et rien de sensible** : pour une personne, prénom, étape et prochain pas seulement. Les écrans de saisie le rappellent (personnes, sujets de prière).
- **Aucun envoi automatique** : un message est relu, puis partagé (feuille du téléphone), copié, ou ouvert dans WhatsApp (`wa.me` sans numéro).
- **Suppression en deux touches** (rencontre, moment, sujet, personne).
- **Aucun point du rapport** (voir plus bas).

## Onglets et écrans

| Adresse | Écran | Contenu |
|---|---|---|
| `/assemblee` | Prochaine — « Se réunir. » | Date, heure, lieu court ; programme ; invitation ; à rappeler ; sujets ouverts. Vide : « Ouvrir sa maison. » |
| `/assemblee/vivre/<id>` | La rencontre — « Vivre. » (« Corriger. » une fois tenue) | Présences, nouveaux, programme et passage, sujets, ce que Dieu a fait, décisions, baptêmes. |
| `/assemblee/personnes` | Personnes — « Prendre soin. » | À rappeler ; la maison ; invités et nouveaux. `?p=<id>` ouvre une personne. |
| `/assemblee/parcours` | Parcours — « Grandir. » | Présences des 8 dernières rencontres, chiffres, deuxième assemblée, rencontres passées. |

Mobile d'abord (440 × 956), nuit par défaut, Signet en relief, un seul bouton plein en bas.

## La prochaine rencontre
- **Série** : une première date, une heure, un lieu, un rythme (1, 2 ou 4 semaines), un nom facultatif. La prochaine rencontre en découle ; elle n'est enregistrée que quand on y touche.
- **Changer** le jour, l'heure ou le lieu : « Celle-ci et les suivantes » (la série repart de ce jour) ou « Seulement celle-ci ».
- **Programme** : Accueil, Louange, La Parole, Partage, Prière, Repas. Chaque moment : titre, qui s'en charge (« Moi », un prénom, ou libre), passage pour la Parole. On ajoute, retire, déplace. La suivante reprend le programme de la dernière (ordre et responsables), **sans le passage**.
- **Messages** : l'invitation (date, heure, lieu, programme, **sans les noms**) ; « Envoyer qui fait quoi » (avec les noms, pour l'équipe).
- « Pas cette fois » passe à la date suivante. Une date passée et non notée reste proposée deux jours ; une rencontre préparée reste « À noter » jusqu'à ce qu'on la vive ou qu'on la passe.

## Vivre la rencontre
- **Présences d'une touche.** « Un nouveau ? » ajoute la personne et la marque présente. Un invité présent pour la première fois devient « Nouveau » et compte dans les nouveaux (annulable).
- La Parole affiche le passage (Bibles intégrées, version retenue pour la lecture).
- **Sujets de prière** : ils restent ouverts d'une rencontre à l'autre, jusqu'à « exaucé ».
- **Ce que Dieu a fait** (texte), **décisions pour Christ** et **baptêmes** : des nombres par rencontre, jamais liés à un nom.
- Tout est gardé au fur et à mesure. « Terminer la rencontre » la marque tenue (vécue en avance, elle prend la date du jour) sans changer la série.
- Une rencontre tenue se corrige ou se supprime depuis Parcours ; on peut **noter une rencontre passée**.

## Personnes
- Étapes : Invité, Nouveau (la maison n'en compte pas encore) ; Régulier, Membre, Sert, Prêt à animer (la maison).
- **À rappeler** : absent de la dernière rencontre tenue, alors qu'il était dans la maison quand elle s'est terminée, ou qu'il était déjà venu ; disparaît après « J'ai pris des nouvelles » (ou le message envoyé), jusqu'à l'absence suivante.
- Supprimer une personne retire son prénom et son prochain pas (et son nom du programme) ; les **comptes** des rencontres tenues restent.

## Parcours et multiplication
- Rencontres tenues, présence moyenne (sans me compter), nouveaux, décisions, baptêmes.
- **Une deuxième assemblée** : trois choses à réunir — qui l'animera, où, pour quand. Quand elles y sont, « La deuxième assemblée est née » (annulable). La deuxième assemblée n'a pas son propre suivi ici.

## Rapport
Rien n'y est envoyé. Aucun point existant ne correspond clairement à une assemblée de maison : DISCIPLES est celui des rencontres de disciple (§32), PWO celui de la prière avec d'autres (§40), EVANG et ÂMES ceux des actions (§33) ; les écrire d'ici risquerait de compter deux fois.

## Données
Fiches (§20) préfixées `assemblee:` : `reglage`, `r:<id>` (rencontre), `p:<id>` (personne), `s:<id>` (sujet de prière). Aucune table ni migration ; hors ligne comme le reste.

## Pas fait
Rappels (ils demanderaient un envoi par le serveur), partage entre comptes, import de contacts, suivi séparé de plusieurs assemblées.
