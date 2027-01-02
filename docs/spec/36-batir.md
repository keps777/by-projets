# §36 — Bâtir

Application `batir` (`/batir`) : bâtir ma relation avec les personnes que je choisis, **chacune à part** (pont, questions, promesses, moments, dates). Sans prénom, une personne s'appelle « X » ; l'application n'invente jamais de prénom. Chaque personne peut avoir un **lien** (dirigeant, codisciple, future compagne) qui donne à son application ses propres écrans ; sans lien, les écrans d'origine ci-dessous. « Mes parents et Moi » (plus bas) est une entrée à part. Préfixe des fiches : `batir:`. Mobile d'abord, nuit par défaut, hors ligne comme le reste (§13), coque en relief (§20). Aucun nom ni chiffre d'exemple : tout vient de ce que je saisis, et tout se crée, se corrige et se supprime.

## Personnes et écran d'accueil

- `/batir` : « Moi et qui ? », une carte « <nom> et Moi » par personne (pierres du mois) et « Ajouter une personne » (un nom par ligne pour en ajouter plusieurs ; « et Moi » à la fin est retiré, les doublons ignorés).
- La liste commence par la carte « Mes parents et Moi » (`/batir/p/parents`).
- `/batir/p/<id>` : la personne, titre « <nom> et Moi », retour vers la liste.
- « Mettre « <nom> et Moi » sur l'écran d'accueil » : l'iPhone ne le permet que depuis Safari. La page `/batir/p/…` est servie sans manifeste (`applis/batir-personne.html`), avec « <nom> et Moi » comme nom d'icône ; depuis l'app installée, on copie le lien pour l'ouvrir dans Safari.
- Icône (Bâtir et chaque « … et Moi ») : un seul cœur, contour noir sans remplissage, ruban rouge de la suite.
- « Retirer cette personne » (feuille du prénom, deux touchers) n'efface que ses fiches.
- Le lien se choisit à l'ajout (« Sans préciser » par défaut ; en collant plusieurs noms, il vaut pour tous) et se change dans la feuille du prénom. Changer de lien n'efface rien : ce qui a été noté sous un autre lien reste et revient si on y retourne. La liste montre le lien sous le nom.

## Prénom et élisions

Le prénom se donne, se change ou se retire avec le lien sous le titre « … et Moi » (« Donner son prénom », puis « Modifier son prénom »). Devant une voyelle ou un h, « de » et « que » s'élident (« d’Aline », « qu’Hélène »). Un nom qui commence par « Le » se contracte au milieu d’une phrase (« au Fr Théodore », « du Fr Théodore »). Les textes proposés ne supposent pas le genre de la personne.

## Onglets (sans lien précisé)

Aujourd'hui · Connaître · Promesses · Moments (`/batir`, `/batir/connaitre`, `/batir/promesses`, `/batir/moments`).

## Les trois liens

Titres et noms d'icône restent « <nom> et Moi ». Le surtitre dit le lien. Les textes « Dirigeant » et « Codisciple » sont au masculin ; « Future compagne » est écrite pour un homme qui se prépare au mariage. L'utilisateur est seul dans l'application : ce que fait l'autre, c'est moi qui le note, et l'écran le dit. **Rien ne part seul** : tout message est un brouillon relu, puis « Ouvrir WhatsApp » (wa.me **sans numéro**) ou « Partager autrement ».

**Ce que chaque lien garde des fonctions communes** : en bas d'Aujourd'hui, « Notre pont et nos dates » (`/pont` : le pont, la pierre du jour, les dates), Connaître, Promesses, Moments, « Modifier son prénom ou le lien » et « Mettre sur l'écran d'accueil ». Ces écrans montrent alors les onglets du lien. Une prière du jour, une consigne faite et un défi relevé posent aussi une pierre.

**Numéro** (facultatif, dirigeant et codisciple) : demandé au premier « Appeler », gardé sur la fiche de la personne, sert au seul lien d'appel.

### Dirigeant

Onglets : Aujourd'hui · Consignes · Rencontres · Honorer (`…/consignes`, `…/rencontres`, `…/honorer`).

- **Aujourd'hui** : « prie pour lui » (un sujet par jour : les miens à tour de rôle, des propositions tant qu'il n'y en a pas ; « J’ai prié », « Un autre sujet », « Mes sujets ») ; **Mon point de la semaine** ; Ses consignes (ce qui reste, puis le fait des sept derniers jours, 4 au plus) ; Écrire, Appeler, Donner (`/donner`), Demander conseil (le message peut être gardé comme question pour la rencontre).
- **Point de la semaine** : du lundi à aujourd'hui, ou la semaine passée (proposée d'office le lundi). RDQD = jours avec une rencontre RDQD ou une saisie au point DDEWG ; Prière = temps au point PA ; Âmes = `nombre:ames` au point ÂMES (mêmes valeurs qu'aux Rapports). Un point lié à aucun projet montre « — » et n'entre pas dans le message. Le brouillon ajoute les consignes faites dans la semaine et celles en cours.
- **Consignes** : à faire, en cours, faites ; la case marque « faite » avec son jour ; corriger, supprimer.
- **Rencontres** : prochaine rencontre (jour, délai) ; mes questions pour lui (cochées une fois posées) ; « Ce qu’il m’a dit » (daté, « En faire une consigne » une seule fois) ; Obéissance : consignes faites sur le total.
- **Honorer** : 1 Thessaloniciens 5:13 (Darby) ; Le remercier, Donner, Le servir ; des façons de l'honorer à cocher (une pierre) ; ce mois-ci : jours de prière et gestes.

### Codisciple

Onglets : Aujourd'hui · Défis · Franchise · Prière (`…/defis`, `…/franchise`, `…/priere`).

- **Aujourd'hui** : défi de la semaine (ma barre et la sienne ; toucher compte, puis revient à zéro après le but ; « L’encourager », « Changer le défi ») ; « Prions l’un pour l’autre » (pour lui : je coche ; pour moi : « Il a prié », noté par moi) ; **jours sans vrai échange** (depuis le dernier échange noté ou moment vécu ; rien n'est supposé tant que rien n'est noté ; à partir de 3, « Appelle-le ce soir ») ; Appeler, Prier à deux (`/ensemble`), Sortir gagner (`/winning`) ; Proverbes 27:17 (Darby).
- **Défis** : celui de la semaine (texte, nombre de fois), des idées, les semaines passées (corrigeables).
- **Franchise** : cinq questions Oui / Non par semaine, « Ce que j’ai à dire », « Envoyer mes réponses » (brouillon des seules questions répondues, que je peux raccourcir) ; 8 dernières semaines cochées quand j'ai répondu **et** que je note qu'il a répondu.
- **Prière** : sujets pour lui et pour moi, exaucés.

### Future compagne

Onglets : Aujourd'hui · Me préparer · Questions · le mois visé (« Les étapes » tant qu'il n'est pas choisi) (`…/preparer`, `…/questions`, `…/etapes`). **Tout commence vide** : ni date, ni page, ni but, ni limite, ni étape ; seulement des idées à prendre ou changer.

- **Aujourd'hui** : mois visé et mois entiers restants ; « prie pour elle » ; les deux livres « Ce qu’une femme devrait savoir sur moi » et « Ce que j’aimerai savoir sur une femme » (chapitres : spirituel, habitudes, physique, intellectuel, amoureux / amoureuse ; 100 pages chacun ; je note la page atteinte ou « +1 » ; pages du jour) ; « L’homme que je deviens » (buts faits sur total, par domaine) ; lettres pour elle (gardées, jamais envoyées).
- **Me préparer** : buts en cours et faits du mois (Spirituel, Caractère, Finances, Foyer, Sagesse) ; limites cochées chaque semaine où je les ai gardées ; une question à lui poser ; les étapes.
- **Questions** : par chapitre, des propositions et les miennes ; « posée » ; sa réponse, notée seulement si elle serait d'accord.
- **Étapes** : mois visé modifiable ou retiré ; étapes à écrire, ou « Prendre les étapes proposées » ; cochées avec leur jour.

## Mes parents et Moi

Honorer ses parents. Une seule entrée, à adresse fixe (`/batir/p/parents`) : la carte en tête de « Moi et qui ? » y mène, sans rien ajouter. Son lien (`parents`) ne se choisit pas et ne se change pas : il vient de l'adresse, donc l'icône de l'écran d'accueil ouvre les bons écrans avant même toute saisie. Titre et nom d'icône : « Mes parents et Moi » ; icône de Bâtir (cœur, ruban). Le rangement sous le widget « Building Critical Relationships For God » se fait sur l'iPhone (ce widget n'est qu'un titre).

**Rien n'est supposé** : ni foi, ni qu'ils sont tous deux en vie, ni prénom. Je coche « Suivre mon père » et/ou « Suivre ma mère » (un seul suffit), avec prénom et téléphone facultatifs ; sans prénom, « Mon père », « Ma mère ». Ne plus suivre n'efface rien. « Tout effacer » (deux touchers) n'efface que les fiches de cette entrée.

Onglets : Aujourd'hui · Prière · Honorer · Souvenirs (`…/priere`, `…/honorer`, `…/souvenirs`). Pas de pont, de questions ni de promesses.

- **Aujourd'hui** : par parent suivi (côte à côte à deux), les **jours sans nouvelles** en très grand (rouge à partir de 7 ; « — » tant que rien n'est noté), « Écrire », « Appeler » (numéro demandé au premier toucher), « On s'est parlé » (coché pour aujourd'hui) ; la prière du jour (après avoir choisi qui) ; la prochaine date ; « Les servir », « Donner » (`/donner`).
- **Jours sans nouvelles** : depuis le dernier jour marqué « On s'est parlé », des mots notés ou un moment vécu (avec ce parent, ou « les deux »). Écrire ne compte pas : rien ne dit que le message est parti ; le brouillon propose « Noter qu'on s'est parlé ».
- **Écrire** : brouillon relu (« Bonjour, je pense à toi. Comment vas-tu ? »), « Ouvrir WhatsApp » (wa.me sans numéro) ou « Partager autrement ».
- **Prière du jour** : mes sujets à tour de rôle ; tant qu'il n'y en a pas, des propositions (salut, santé, besoins…) pour l'un puis l'autre. « J'ai prié », « Un autre sujet ».
- **Prière** : mes sujets pour mon père, pour ma mère, pour les deux ; cochés le jour où j'ai prié ; exaucés.
- **Honorer** : Éphésiens 6:2 (Darby, texte de l'application), « Donner », des gestes à cocher pour aujourd'hui, un geste libre, les gestes du mois.
- **Souvenirs** : dates à retenir (anniversaires proposés), « Ce qu'ils m'ont dit » (« il » ou « elle » si je n'en suis qu'un), moments prévus et vécus (« avec qui » quand je suis les deux).

## Les pierres

Une pierre = un geste fait, comptée dans le mois de son jour. Les pierres sont **calculées**, jamais stockées à part :

- un geste d'Aujourd'hui (suggestion faite, ou geste libre) ;
- une promesse tenue (jour où elle est marquée tenue) ;
- une question posée (une par question et par jour) ;
- un moment vécu (jour du moment) ;
- selon le lien : un jour de prière pour la personne, une consigne faite, un défi relevé.

Supprimer ou annuler l'élément retire sa pierre.

## Aujourd'hui

- **Pont de pierre** en relief : 13 pierres, posées depuis les deux rives, la clef de voûte en dernier. La prochaine pierre est rouge, les suivantes en pointillés. Au-delà de 13, le pont est terminé et le compte continue. Le chiffre du mois est au centre ; le mois précédent est rappelé s'il a des pierres. Vide : « La première pierre attend. » Toucher le pont ouvre les pierres du mois.
- **La pierre d'aujourd'hui** : un petit geste proposé (30 gestes, un par jour, à tour de rôle) ; « Une autre idée » passe au suivant. Bouton du bas « C’est fait ». Une fois le geste du jour posé : « Pierre posée », « Annuler », et le bouton devient « Poser une autre pierre » (geste libre, avec sa date).
- **Les pierres du mois** : la liste ; un geste libre ou proposé se corrige et se supprime ; les autres renvoient à leur onglet.
- **Dates à retenir** : titre, jour, « revient chaque année », ce que je compte faire. Triées par prochaine échéance, avec le nombre de jours (jusqu'à 60). Une date du 29 février tombe le 28 les autres années. Une nouvelle date déjà passée coche « revient chaque année ». Les dates passées (non annuelles) restent en bas, grisées, pour être corrigées ou supprimées.
- Verset : 1 Corinthiens 13:4 (Louis Segond 1910).

## Connaître

- 40 questions originales et respectueuses, 8 par thème : Cœur, Foi, Famille, Argent, Avenir. Une carte à la fois ; glisser ou « Autre question » change de carte. Le thème s'ouvre sur sa première question non posée.
- Sous la carte : « Ce que j’ai entendu » et « Ma propre réponse », gardés dès qu'on quitte le champ. Rappel permanent : « Note seulement ce que <prénom> serait d’accord que tu gardes. »
- « Question posée » date la question (une pierre) et passe à la suivante. « Annuler aujourd’hui » retire la date du jour. « Effacer ce qui est noté » (deux touchers) vide la carte.
- « Tout ce que j’ai noté » : liste des questions posées ou annotées ; toucher ouvre la carte.

## Promesses

- **Mur de briques** en relief : les promesses tenues sont posées (jusqu'à 10 dessinées, le reste compté) ; celles à tenir attendent au-dessus, la promesse choisie (par défaut la plus proche) en rouge. Vide : briques en pointillés. Titre : « N sur M tenues ».
- **À tenir** : triées par date (sans date à la fin), date dépassée signalée. Une promesse est choisie (la première par défaut) ; les touches « Tenue », « Reporter », « Prévenir <prénom> » agissent sur elle. « Modifier » corrige ou supprime.
- **Reporter** : demain, dans une semaine, ou un jour choisi ; le nombre de reports est affiché.
- **Prévenir** : un court message que je relis et corrige, puis « Partager » (partage du téléphone, sinon copie). L'application n'envoie rien elle-même.
- **Tenues** : liste ; rouvrir, corriger ou supprimer.

## Moments

- **Chemin de pas japonais** en relief, dans l'ordre du temps : vécus (clairs), le prochain (rouge), les suivants (sombres) ; les moments sans date à la fin. Les trois derniers vécus sont montrés, « Voir tout le chemin » montre le reste. Toucher une pierre ouvre le moment. Vide : trois pas en pointillés.
- Un moment : ce qu'on fait, jour (facultatif), précision, « déjà vécu », « ce que j’ai appris ». Un moment à venir se marque « C’est vécu » ; une date passée non confirmée est signalée « à confirmer ».
- Sous le chemin : « Après le dernier moment, j’ai appris… » pour le dernier moment vécu.
- Bouton du bas « Prévoir un moment ».

## Données

La première personne garde les fiches `batir:profil`, `batir:geste:<id>`, `batir:question:<n>`, `batir:promesse:<id>`, `batir:moment:<id>`, `batir:date:<id>` ; les suivantes ont les mêmes sous `batir:p:<id>:`. Aucune table de plus. Aucun temps n'est compté au rapport : aucun point existant ne correspond à cette relation.

Le lien et le numéro sont dans la fiche `profil` (absents : comme avant, aucune reprise de données). Fiches propres aux liens, sous la même racine : `sujet:`, `prie:<jour>`, `consigne:`, `demande:`, `dit:`, `rencontre`, `defi:<lundi>`, `echange`, `franchise:<lundi>`, `livre:moi|elle`, `mariage`, `but:`, `limite:`, `chapitre:`, `lettre:`, `etape:`. Logique pure : `liens.ts`, `dirigeant.ts`, `codisciple.ts`, `compagne.ts`, `parents.ts` ; écritures : `depot.ts`, `parents-depot.ts`.

« Mes parents et Moi » : fiches sous `batir:p:parents:` (pas de `profil`) : `famille`, `echange:pere`, `echange:mere`, et `sujet:`, `prie:`, `dit:`, `moment:`, `date:`, `geste:` comme ailleurs, avec `qui` (`pere`, `mere` ; absent : les deux) sur les sujets, les mots et les moments.

## Hors périmètre pour l'instant

Rappels et notifications (dates, promesses) : ils demandent un travail côté serveur.
