# §31 — Winning Famille

> Application de la suite (§20), adresse `/winning-famille`. Gagner à Christ les membres de **sa propre famille** : prier pour eux, faire un prochain geste, être là, et garder ce que Dieu fait.

## Principes
- **Privé** : visible par son seul auteur ; fiches cachées (préfixe `famille:`), absentes du Carnet et du PDF.
- **Rien de sensible** : aucun champ santé, argent ou disputes. Un proche = un prénom (ou un rôle), une étape facultative, un prochain geste.
- **Étapes douces et facultatives** : Je prie → Écoute → Cherche → Avec Jésus. Un proche sans étape reste normal ; retoucher l'étape choisie l'efface.
- **Aucune donnée de départ** : états vides dessinés ; tout se crée, se corrige et se supprime.

## Écrans
Onglets : Aujourd'hui · Projets · Cahier · Parcours.

1. **Aujourd'hui** : titre = le geste du jour (« Appelle … », « Prie pour … ») ; une maison dont les fenêtres sont les proches (celle du jour allumée) ; la semaine (ce qui est fait, ce qui vient) ; « Prier d'abord » ; « Ma famille ». Bouton du geste, « Plus tard » (reporte à demain ; sans geste prévu, passe au proche suivant).
2. **Ma famille** (`/famille`) : un arbre dont « Toi » est le pied ; le trait du rond dit l'étape ; la question qui attend ; la liste complète ; « Ajouter un proche ».
3. **Un proche** (`/proche/<id>`) : les gestes comptés autour de lui (café, repas, visite, appel) ; la ligne des étapes ; sa question ; le prochain pas ; ses dernières notes. « Prier pour … », « Noter », « Modifier » (prénom, rôle, question, intentions de prière, suppression avec confirmation).
4. **Prier** (`/prier[/<id>]`) : plein écran, une bougie, un proche à la fois, ses intentions, Actes 16.31 ; « Amen, suivant » marque le proche prié aujourd'hui. À la fin, le temps passé peut être compté au point **PA** (sur demande seulement).
5. **Mes chemins** (`/chemins`) : la carte de la maison vers chaque proche, et les chemins en cours. « Nouveau chemin » : cinq pas proposés, tous modifiables.
6. **Un chemin** (`/chemin/<id du proche>`) : le sentier des pas, le pas courant en rouge. « Préparer ce pas » (quoi, quel geste, quel jour → prochain geste), « C'est fait ». Ajouter, corriger, retirer des pas ; supprimer le chemin. 1 Jean 3.18.
7. **Noter après** (`/noter[/<id du proche>]`) : le geste fait, une page de cahier, un mot-clé (Nouvelles, Question, Prière, Ouverture), le prochain geste, une intention ajoutée à la prière. Une « Question » devient « sa question ». Si l'Évangile a été partagé, les minutes peuvent aller au point **EVANG** (temps, 1 personne). Si le geste noté était le pas préparé du chemin, ce pas est coché.
8. **Cahier** (`/cahier`) : « Dieu a répondu » (prières exaucées, avec depuis quand) et les conversations ; chacune se corrige et se supprime.
9. **Les dates** (`/dates`) : la roue de l'année, le compte à rebours, anniversaires (chaque année) et fêtes, avec ce qu'on compte faire.
10. **Parcours** (`/parcours`) : un jardin de l'année (une tige par mois, haute selon les gestes ; une fleur par mois exaucé), les totaux, Galates 6.9, les dates qui viennent, « Rendre grâce ».

## Données (fiches)
`famille:proche:<id>`, `famille:geste:<id>`, `famille:chemin:<id du proche>`, `famille:note:<id>`, `famille:exauce:<id>`, `famille:date:<id>`. Supprimer un proche supprime ses gestes, son chemin, ses notes et ses prières exaucées ; ses dates restent, sans lien. Aucune table ni migration.

## Choix du geste du jour
1. Le prochain geste dont le jour est arrivé (le plus ancien d'abord) ; 2. sinon un geste sans jour ; 3. sinon le proche prié il y a le plus longtemps (« Prie pour … »). Un geste prévu plus tard ne passe pas devant.

## Pas encore fait
Rappels par notification (travail serveur) ; partage à plusieurs.
