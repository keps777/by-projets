# §29 — Winning - General (« Le Chemin »)

Application de la suite (§20), adresse `/winning` : gagner des âmes. Depuis le 2 janvier 2027, à la demande de Luther, elle **reprend l'application « Le Chemin »** (faite dans claude.ai), avec le thème « Le Signet ». L'ancienne version (réponses en bulles, pont, codes à scanner, cahier) est retirée ; elle reste dans l'historique du dépôt.

## Écrans (onglets en bas)
- **Parcours** : onze étapes en cinq temps ; pour chacune la vérité, l'objectif, les versets, les objections liées et les scénarios (profil, disposition, profondeur), avec un mode entraînement qui cache les répliques.
- **Objections** : banque, filtres, recherche, fiche, arguments détaillés, mode conversation.
- **Entraînement** : révision espacée.
- **Ajouter** : sources gardées, propositions à valider, idées.
- **Contacts** : sorties chronométrées, personnes rencontrées, rappels, message de relance (WhatsApp, SMS).
- Recherche générale, notifications dans l'app, versets en grand (Louis Segond de l'app).

## Comment c'est fait
- L'application d'origine est reprise telle quelle (`app/public/chemin/` : `cadre.html`, `cadre.css`, `app.js`) et affichée dans un cadre par `app/src/apps/winning/Winning.svelte`.
- `pont.js` lui donne la base et le compte qu'elle attend ; `depot.ts` répond avec le contenu de départ et les fiches du compte.
- Couleurs : fin de `cadre.css` (papier, encre, un seul rouge ; l'étape « Le remède » est en rouge). Polices et marges sûres : `habillage.ts`.

## Contenu de départ : chiffré
Le dépôt est public : le contenu (étapes, scénarios, objections, arguments, sources, propositions) est dans `app/public/chemin/contenu.bin`, **chiffré** (AES-256-GCM, puis gzip). La clé n'est jamais dans le code : elle est dans le compte (fiche `winning:cle`). Sans connexion au compte, rien ne s'ouvre. Gardé sur l'appareil à la première ouverture (hors ligne). Ne jamais mettre de contact ni de donnée d'une personne dans un fichier du dépôt.

## Données (fiches `winning:`, §20)
- `winning:cle` : `{ k }`, la clé du contenu.
- `winning:ch:<collection>/<id>` : `{ v }` un document écrit ou corrigé, ou `{ efface: true }` un document de départ retiré.
- `winning:ch:crm`, `winning:ch:crm/contacts/<id>`, `winning:ch:crm/sorties/<id>` : réglages, personnes et sorties. Une personne peut avoir nom, profil, disposition, étape, décision, téléphone, rappel, motif, notes (comme dans « Le Chemin »).
- `winning:ch-rapport:crm/contacts/<id>` : les saisies du rapport liées à la personne.

## Rapport
Une sortie terminée ajoute son temps et le nombre de personnes notées au point **EVANG** (`temps`, `nombre:personnes`). Une personne notée hors sortie ajoute 1 à EVANG. Une décision ajoute 1 à `nombre:ames` au point **ÂMES** ; décocher ou retirer la personne annule. Sans projet relié au point, rien n'est ajouté.

## Hors de cette version
Les boutons qui demandent l'IA (simuler, corriger, analyser une source) n'existent que dans claude.ai : ils sont cachés. Une source ajoutée est gardée, pas analysée. Aucune alerte quand l'application est fermée. Les routines de « Le Chemin » écrivent toujours dans l'application claude.ai, pas ici.
