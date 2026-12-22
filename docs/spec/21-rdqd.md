# §21 — RDQD (rencontre dynamique quotidienne avec Dieu)

Adresse `/rdqd`, point du rapport **DDEWG** (mesures `fois` et `temps`), fiches `rdqd:` (§20). Thème « Le Signet ».
Parcours d'origine : maquettes « RDQD, l'appli » ; l'habillage est celui du Signet.

## Accueil (« Rencontre Dieu. »)
- Le passage proposé, « là où tu en es » : la suite du projet « livre » suivi le plus récemment, sinon la suite de la dernière rencontre, sinon Jean 1. « Changer de passage » : livre et chapitre.
- Bouton noir « Commencer » (« Reprendre la rencontre » si une est en cours, « Relire ma page » une fois faite). « Seulement 10 minutes ? » ouvre directement le texte avec un objectif de 10 minutes.
- La semaine (lundi à dimanche) : un jour est plein s'il a une rencontre au cahier ou du temps au point DDEWG.
- « À obéir aujourd'hui » : les pas décidés dans une rencontre pour ce jour, à cocher (mêmes lignes que les obéissances de Luther Life).
- Mes projets (« Nouveau » dans un volet) et la dernière page du cahier. Onglets : Aujourd'hui · Cahier · Ma Bible.

## La rencontre
Quatre étapes, librement parcourues : **Silence · Méditer · Prier · Obéir**, puis **Amen**.
- Chronométrée dès « Commencer » ; même chrono que la case « Jour » des rapports (clé = point DDEWG).
- **Gardée sur l'appareil à chaque frappe** (`luther-life:rdqd:encours`) : rechargement ou fermeture ne perdent rien. Après plus de 3 h sans action, le trou n'est pas compté ; l'heure se corrige à la fin.
- « Terminer maintenant » et « Abandonner » (avec confirmation) depuis l'accueil.

### Méditer
- Texte de la Bible intégrée (§19 : Darby, Martin 1744, King James), à partir du verset où l'on en est ; versets précédents et chapitres voisins à la demande.
- Toucher un verset ouvre ses points. Les points sont **numérotés automatiquement et ancrés au passage** (« Actes 3:6-7 », puis 1. 2. 3.). La plage s'agrandit ou se réduit verset par verset, sans chevaucher un autre passage.
- Types : Point, Question, Prière, Obéir. Point clé ★.
- Revenir au texte (bouton, flèche ou geste) transforme le texte en cours en point ; un passage sans point disparaît ; effacer le texte d'un point le retire.

### Prier, Obéir
- « Prie ce que tu viens de voir » : les points clés, sinon tous ; toucher marque « prié ». Prière écrite facultative.
- « Et toi ? » : un pas précis, aujourd'hui ou demain ; il est **ajouté aux obéissances** de ce jour.

### Amen
- Enregistre au point DDEWG le temps et 1 fois (saisie « minuteur » du jour du début) et range la rencontre au cahier (`rdqd:r:<id>`). Si le chrono a déjà été validé depuis les rapports, seul « 1 fois » est ajouté.
- Moins d'une minute et rien d'écrit : rien n'est enregistré.
- L'heure de début et de fin se corrige (le temps du rapport suit).

## Le cahier (« Relire. »)
Toutes les rencontres par mois, recherche (mots, verset, date ; sans accents). Une page se relit, se **corrige** (points, types, ★, prière, heures), se supprime (avec confirmation ; son temps et sa fois quittent le rapport) et se partage.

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

## Projets et Ma Bible
- Projet (`rdqd:p:<id>`) : un **livre** (1, 2, 3 ou 5 chapitres par rencontre) ou un **thème** (10 à 60 rencontres), avec date de fin du lundi au vendredi, recalculée sur ce qui reste (rien à « rattraper »). Pause, reprise, suppression (les rencontres restent).
- Ma Bible (« Parcourir. ») : les 66 livres chapitre par chapitre, les chapitres médités remplis, celui où l'on en est en rouge ; toucher un chapitre montre ses rencontres et permet de le méditer.

## Code
`app/src/apps/rdqd/` : `modele.ts`, `texte.ts`, `suite.ts` (fonctions pures, testées dans `rdqd.test.ts`), `etat.svelte.ts` (rencontre en cours, cahier, projets), un composant par écran. Parcours `app/e2e/rdqd.spec.ts` (captures avec `RDQD_CAPTURES=<dossier>`).
