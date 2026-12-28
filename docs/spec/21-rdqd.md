# §21 — RDQD (rencontre dynamique quotidienne avec Dieu)

Adresse `/rdqd`, point du rapport **DDEWG** (mesures `fois` et `temps`), fiches `rdqd:` (§20). Thème « Le Signet ».

Référence visuelle : la maquette « RDQD, l'appli », version 3 (onze écrans, « Le Signet, avec du relief ») : pages claires, épaisseurs en aplats (ni halo ni dégradé), le rouge pour « tu es ici ». Nuit par défaut ; de jour, les pages sont blanches.

Onglets : **Aujourd'hui · Projets · Cahier · Parcours**.

## Aujourd'hui (« Reprends ici »)
- Surtitre : la date et l'heure. Titre : « Rencontre Dieu » tant que le cahier est vide, puis « Reprends ici » (« On reprend » après deux jours sans rencontre, « Reprends » si une est en cours, « C'est fait » ensuite).
- Une **Bible ouverte** à l'endroit proposé (« là où tu en es » : la suite du projet « livre » suivi le plus récemment, sinon la suite de la dernière rencontre, sinon Jean 1) : livre, chapitre, verset, le texte sur la page de droite. La toucher commence. « Changer de passage » : livre et chapitre.
- En bas : « Commencer » et « 10 min » (ouvre directement le texte, objectif de 10 minutes). En cours : « Reprendre la rencontre », avec « Terminer maintenant » et « Abandonner » (confirmation). Faite : « Relire ma page », « Une autre rencontre ».
- La semaine (lundi à dimanche) : un jour est coché s'il a une rencontre au cahier ou du temps au point DDEWG.
- « À obéir aujourd'hui » : les pas décidés dans une rencontre pour ce jour, à cocher (mêmes lignes que les obéissances de Luther Life).
- Les projets en cours en petites cartes, et « + » pour en créer un.

## La rencontre
Quatre étapes en barres, librement parcourues : **Silence · Méditer · Prier · Obéir**, puis **Amen**.
- Chronométrée dès « Commencer » ; même chrono que la case « Jour » des rapports (clé = point DDEWG).
- **Gardée sur l'appareil à chaque frappe** (`luther-life:rdqd:encours`) : rechargement ou fermeture ne perdent rien. Après plus de 3 h sans action, le trou n'est pas compté ; l'heure se corrige à la fin.

### Méditer
- Texte de la Bible intégrée (§19 : Darby, Martin 1744, King James), à partir du verset où l'on en est ; versets précédents et chapitres voisins à la demande ; toucher le titre change de passage ou de version.
- Un toucher **choisit** un verset (page claire, marque rouge) ; le bouton « Écrire sur le verset N » (ou un second toucher) ouvre ses points. Un passage annoté porte le nombre de ses points. « Prier » passe à la suite.
- Les points sont **numérotés automatiquement et ancrés au passage** (« Actes 3:6-7 », puis 1, 2, 3). La plage s'agrandit ou se réduit verset par verset, sans chevaucher un autre passage.
- Barre au-dessus du clavier : Point, Question, Prière, Obéir, ★ (elle agit sur le point où l'on écrit) et « OK ». Entrée = point suivant.
- Revenir au texte (OK, flèche ou geste) transforme le texte en cours en point ; un passage sans point disparaît ; effacer le texte d'un point le retire.

### Prier, Obéir (un seul écran)
- « Prie ce que tu as vu » : les points clés, sinon tous, en fiches ; toucher une fiche la marque priée et passe à la suivante. Prière écrite facultative (« Écrire ma prière »).
- « Et toi ? » : un pas précis, aujourd'hui ou demain ; il est **ajouté aux obéissances** de ce jour.

### Amen
- Enregistre au point DDEWG le temps et 1 fois (saisie « minuteur » du jour du début) et range la rencontre au cahier (`rdqd:r:<id>`). Si le chrono a déjà été validé depuis les rapports, seul « 1 fois » est ajouté.
- Moins d'une minute et rien d'écrit : rien n'est enregistré.
- L'heure de début et de fin se corrige (le temps du rapport suit).

## Le cahier (« Mon cahier »)
- La rencontre la plus récente ouverte comme une page de carnet, les précédentes en lignes (date, passage, extrait, durée) par mois ; recherche (mots, verset, date ; sans accents). « Coller une méditation ».
- Une page : l'heure (à toucher pour la corriger), les passages et leurs points, la prière et le pas ; « Envoyer » (feuille de partage) et « Copier ». « ··· » : **corriger** (points, types, ★, prière, texte libre), voir le texte à partager, **supprimer** (avec confirmation ; son temps et sa fois quittent le rapport).
- Une correction ne retire que les passages que l'on vient de vider : un passage collé sans point (référence et citation) reste.

## Format texte (partage et collage)
```
RDQD, 21/12/26
21h47-22h48 (1h01)

Actes 3:6-7 « texte des versets »
1. …
2. …

Actes 3:12 « … »
1. …
```
- Partage : « Copier » ou « Envoyer… » (feuille de partage de l'iPhone). La prière et le pas d'obéissance ne sont pas dans le texte ; les types autres que Point s'écrivent « 2. Question : … » ; ★ ne s'écrit pas.
- Collage (`/rdqd/coller`) : relit date, heures, références (noms, abréviations, anglais) et points ; **tout ce qui n'est pas reconnu est gardé tel quel**. La case « la compter dans mon rapport » est cochée seulement si le jour n'a pas déjà de temps (pour ne pas compter deux fois).

## Projets (« Mes projets »)
- Projet (`rdqd:p:<id>`) : un **livre** (1, 2, 3 ou 5 chapitres par rencontre) ou un **thème** (10 à 60 rencontres), avec date de fin du lundi au vendredi, recalculée sur ce qui reste (rien à « rattraper »).
- Création : on prend le livre sur une étagère (ou dans la liste), la date de fin s'affiche avant de créer.
- Les projets en cours sont des volumes reliés (avancement, date de fin) ; les terminés sont listés dessous avec leur date.
- Un projet : son chemin, une station par chapitre (ou par rencontre), la rouge = « tu es ici », quelques repères bibliques (Genèse, Matthieu, Luc, Jean, Actes) ; fin prévue ; pause, reprise, suppression (les rencontres restent) ; ses rencontres.

## Parcours (« Ma Bible »)
- Les 66 livres sur quatre étagères, chaque dos rempli selon les chapitres médités (avant cette année / cette année), le signet rouge sur le livre en cours, le pourcentage des 1 189 chapitres, et le cumul des trois dernières années au plus.
- Un livre : ses chapitres en tuiles ; le chapitre choisi montre les versets sur lesquels on a écrit, ses rencontres, et « Méditer le chapitre ».

## Avec l'app Bible (§38)
- **Un seul rangement des surlignages** : ce qui est surligné dans Bible se voit dans RDQD (page de la Bible ouverte, texte à méditer, texte au-dessus des points, citation au cahier) et inversement.
- En méditant, sous le verset choisi : les pastilles de couleur. Toucher la couleur en place la retire ; les mots surlignés et les notes restent.
- « Méditer » depuis Bible ouvre l'écriture sur le passage choisi (`passage.ts`) : nouvelle rencontre à « Méditer », ou passage ajouté à la rencontre en cours, converti dans sa version. Un passage déjà noté s'ouvre tel quel.
- La citation au cahier ne porte les surlignages que si sa version est retrouvée (texte identique) ; sinon elle s'affiche comme avant.

## Fiches
Formats inchangés (`rdqd:r:<id>`, `rdqd:p:<id>`, rencontre en cours sur l'appareil) : tout ce qui a été écrit avant la version 3 reste lisible, sans conversion.

## Pas fait
Rappels (ils demandent un travail côté serveur).

## Code
`app/src/apps/rdqd/` : `modele.ts`, `texte.ts`, `suite.ts`, `vue.ts`, `chemin.ts` (fonctions pures, testées dans `rdqd.test.ts` et `vue.test.ts`), `etat.svelte.ts` (rencontre en cours, cahier, projets), un composant par écran, `rdqd.css` (sous `.rdqd`). Parcours `app/e2e/rdqd.spec.ts` (captures 440 × 956 avec `RDQD_CAPTURES=<dossier>`).
