# §36 — Bâtir

Application `batir` (`/batir`) : bâtir ma relation avec les personnes que je choisis, **chacune à part** (pont, questions, promesses, moments, dates). Sans prénom, une personne s'appelle « X » ; l'application n'invente jamais de prénom. Préfixe des fiches : `batir:`. Mobile d'abord, nuit par défaut, hors ligne comme le reste (§13), coque en relief (§20). Aucun nom ni chiffre d'exemple : tout vient de ce que je saisis, et tout se crée, se corrige et se supprime.

## Personnes et écran d'accueil

- `/batir` : « Moi et qui ? », une carte « <nom> et Moi » par personne (pierres du mois) et « Ajouter une personne » (un nom par ligne pour en ajouter plusieurs ; « et Moi » à la fin est retiré, les doublons ignorés).
- `/batir/p/<id>` : la personne, titre « <nom> et Moi », retour vers la liste.
- « Mettre « <nom> et Moi » sur l'écran d'accueil » : l'iPhone ne le permet que depuis Safari. La page `/batir/p/…` est servie sans manifeste (`applis/batir-personne.html`), avec « <nom> et Moi » comme nom d'icône ; depuis l'app installée, on copie le lien pour l'ouvrir dans Safari.
- Icône : deux cœurs qui se fondent, la partie commune en rouge.
- « Retirer cette personne » (feuille du prénom, deux touchers) n'efface que ses fiches.

## Prénom et élisions

Le prénom se donne, se change ou se retire avec le lien sous le titre « … et Moi » (« Donner son prénom », puis « Modifier son prénom »). Devant une voyelle ou un h, « de » et « que » s'élident (« d’Aline », « qu’Hélène »). Un nom qui commence par « Le » se contracte au milieu d’une phrase (« au Fr Théodore », « du Fr Théodore »). Les textes proposés ne supposent pas le genre de la personne.

## Onglets

Aujourd'hui · Connaître · Promesses · Moments (`/batir`, `/batir/connaitre`, `/batir/promesses`, `/batir/moments`).

## Les pierres

Une pierre = un geste fait, comptée dans le mois de son jour. Les pierres sont **calculées**, jamais stockées à part :

- un geste d'Aujourd'hui (suggestion faite, ou geste libre) ;
- une promesse tenue (jour où elle est marquée tenue) ;
- une question posée (une par question et par jour) ;
- un moment vécu (jour du moment).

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

## Hors périmètre pour l'instant

Rappels et notifications (dates, promesses) : ils demandent un travail côté serveur.
