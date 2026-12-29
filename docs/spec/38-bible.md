# §38 — Bible (lire, compter, surligner)

Adresse `/ma-bible` (`/bible` reste l'écran Bible de Luther Life, §19). Point du rapport **BR** (temps), fiches `mabible:` (§20).

Mots de la personne : « La Bible doit se lire et avoir un compteur comme dans My Bible and Me » ; « un très bon système de surlignage […] et connecté à l'app RDQD ». L'application « My Bible and Me » n'a pas été retrouvée : **le compteur et la palette sont provisoires** (captures demandées) ; le journal de lecture et les surlignages sont gardés de façon à pouvoir les présenter autrement sans rien perdre.

Référence visuelle : `maq-bible` (Aujourd'hui, Lire, Comparer, Les livres), « Le Signet » en relief. Onglets : **Aujourd'hui · Lire · Livres · Cahier**. On part de zéro : aucune donnée inventée.

## Aujourd'hui
- Titre « Ouvre ta Bible » tant que rien n'est lu, puis « Reprends à Jean 3 ».
- Une **Bible ouverte** : les pages passent de droite à gauche avec la lecture ; « n chapitres lus » et « m à découvrir ».
- La journée : chapitres, versets, minutes (point BR, toutes sources).
- Touches : Lire, Les 66 livres, Comparer. En bas : « Lire Jean 3 ».
- **Compteur** : chapitres lus sur 1 189, versets sur 31 102, Ancien Testament sur 929, Nouveau sur 260, la semaine (7 jours), lectures au total (relectures comprises), Bible entière : n fois, et le tour suivant.

## Lire
- Grand texte à empattements, taille réglable (18 à 32), interligne 1,65. **Louis Segond 1910**, **Darby**, ou **Les deux** verset par verset. Une fois le texte défilé, le signet s’efface et le texte s’arrête sous la barre d’état.
- Toucher le titre : choisir Ancien/Nouveau Testament, livre, chapitre. Précédent / suivant (boutons, ou glisser). On reprend au chapitre et au verset où l'on s'est arrêté.
- **Hors ligne** : les 132 fichiers des deux traductions sont mis de côté en arrière-plan à la première ouverture (cache `bible-v2` du service worker).
- En bas : « Chapitre lu, au suivant ». Déjà noté aujourd'hui : « Chapitre suivant », avec « Compter une relecture ». Après avoir noté : « Annuler ».

### Un seul découpage des chapitres
La navigation et le compteur suivent les chapitres de Louis Segond (1 189). Darby numérote autrement certains passages (titres des psaumes, coupures de chapitres, Joël, Malachie) : son texte est rangé sous le chapitre Segond correspondant, avec **ses propres numéros** (« 32:1 » s'il vient du chapitre voisin). En « Les deux », les versets sont alignés par le contenu (tables `noyau/tables.ts`, vérifiées sur les textes).

## Compteur et journal de lecture
- Chaque lecture est une fiche datée `mabible:l:<id>` = `{ j, h, vs, ch: [[livre, chapitre]] }`. **Tous les chiffres en sont calculés** ; relire compte à nouveau.
- « Déjà lu avant » (chapitres, livre, testament, Bible) : `j` vide ; compte dans les totaux, pas dans le jour ni la semaine.
- Corrections : annuler juste après, retirer une lecture dans l'historique, dans la fiche d'un chapitre ou d'un livre.
- Livre lu n fois = tous ses chapitres lus au moins n fois ; de même pour la Bible.
- Un chapitre ne compte que si on le dit (le bouton) : ouvrir ou faire défiler ne note rien.

## Les 66 livres
Trois étagères : chaque dos se remplit avec les chapitres lus, le rouge pour le livre en cours. Sous les étagères, le livre choisi : ses chapitres en tuiles (lu, en cours, à lire, nombre de lectures). Toucher une tuile : lire, noter lu aujourd'hui, déjà lu avant, retirer une lecture. « Cocher plusieurs » pour en noter d'un coup. « Corriger le livre » et « J'ai déjà lu… » (testament ou Bible).

## Surlignage
- Cinq couleurs (jaune, vert, bleu, rose, violet : celles de §19), lisibles de jour et de nuit. Chaque couleur peut recevoir **un nom** choisi par la personne (aucun nom proposé).
- **Versets entiers** : toucher un ou plusieurs versets ; le premier bouton applique la dernière couleur en un toucher. **Surligneur** (réglage) : un toucher sur un verset le surligne, un autre l'efface.
- **Des mots dans un verset** : « Mots » (toucher le premier puis le dernier) ou la sélection de texte de l'iPhone.
- Changer, retirer (avec « Annuler »), **note** sur un surlignage (retirer la couleur garde la note), copier, partager.
- Stockage : la note `bible-surl:<livre>.<chapitre>` de §19, **inchangée pour les versets** (`{ "16": "jaune" }`, numérotation Darby, version par défaut de `/bible`) ; mots, notes et dates sous la clé `x`, que `/bible` conserve sans l'afficher. Rien de ce qui existait n'est perdu. Les autres numérotations (Segond, Martin, King James) sont converties à l'affichage.

## Cahier
- **Surlignages** : filtres par couleur, par livre, « médités avec RDQD ». Toucher : ouvrir, copier, partager, note, couleur, retirer.
- **Notes** : les notes des surlignages ; les pages du cahier « Notes durant mes lectures bibliques » (§19), s'il existe.
- **Historique** : les lectures par jour, chacune retirable.

## Lien avec RDQD (§21)
- Mêmes surlignages des deux côtés (un seul rangement).
- « Méditer » sur un verset ou un passage choisi ouvre l'écriture de RDQD sur ce passage, dans la version lue. S'il y a une rencontre en cours, le passage s'y ajoute.
- Les versets déjà médités portent un trait et la mention « Médité le… », qui ouvre la page du cahier RDQD.

## Chrono de lecture
Toujours sous les yeux sur la page Lire (il reste en haut quand le texte défile) : la **séance** en grand, le **chapitre** ouvert, les minutes du **jour**, et « Pause » / « Reprendre ». Il part tout seul à l'ouverture ; une pause arrête aussi le temps noté au rapport. Sans toucher l'écran pendant 4 minutes, il passe en veille. Une séance continue si l'on revient dans les 15 minutes. Forme propre à la suite.

## Paragraphes
En Louis Segond ou en Darby, les versets se suivent dans le fil de leur **paragraphe**, numéros en petit ; un verset se touche et se surligne comme avant. En poésie (Psaumes…), chaque vers garde sa ligne. « Les deux » reste verset par verset, pour comparer. Le découpage est dans `/bible/<lsg|darby>/paragraphes.json` (livre → chapitre → versets qui ouvrent un paragraphe), gardé hors ligne avec les textes ; sans lui, on lit verset par verset. Il est produit par `scripts/paragraphes.py` à partir de `icfmp/Bible-Resources` (domaine public) : Louis Segond 1910 d'eBible, et Darby révision 2024 de Bibles et Publications Chrétiennes (seules les coupures sont reprises, le texte reste celui de 1885).

## Temps de lecture (BR)
Compté quand la page Lire est au premier plan et que l'on a touché l'écran depuis moins de 4 minutes ; écrit au point **BR** (une saisie « minuteur » prolongée tant que la lecture continue, à partir de 20 s). **Pas compté** si le chrono BR des rapports ou un bloc de lecture tourne, ou si une rencontre RDQD est ouverte (son temps va à DDEWG). Les chapitres ne sont pas envoyés au rapport.

## Pas fait
Rappels ; plans de lecture ; recherche dans le texte ; reprise du compteur de « My Bible and Me ».

## Code
`app/src/apps/ma-bible/` : `noyau/` (fonctions pures testées : numérotation, compteur, surlignage, temps ; tables), magasins à la racine, `pages/`, `composants/`, `ma-bible.css`. Parcours `app/e2e/ma-bible.spec.ts` (captures 440 × 956 avec `BIBLE_CAPTURES=<dossier>`).
