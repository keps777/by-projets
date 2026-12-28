# §44 — Agents IA

> Application de la suite (§20), adresse `/agents`. Un agent par thème : il fait sa veille (ou ses rappels), Claude prépare le texte, Claude en fait un podcast audio à deux voix (Résumé audio) avec NotebookLM et le range dans la zone de l'agent.

## Principes
- **Neuf agents de départ**, écrits dans `modele.ts` ; Luther change le nom, le rythme, les sources, la consigne du podcast et l'adresse du notebook (« Régler »). « Revenir au réglage de départ » garde le notebook.
- **La veille vient de Claude** (tâche programmée dans Claude Duet) : Luther la colle dans la zone. Rien ne part de l'application, rien n'y arrive tout seul.
- **NotebookLM reste à Luther** : le compte gratuit, le notebook, la génération et le téléchargement se font dans NotebookLM (pas d'accès automatique pour un compte gratuit). L'application prépare tout à copier.
- **En mots simples** : chaque point de veille porte « En clair » et « Ce que ça implique ».
- **Aucun point du rapport, aucune table** : fiches `agents:` (`a:<agent>` réglage, `e:<id>` veille, `v:<id>` épisode), exclues du Carnet.

## Les agents

| Agent | Thème | Rythme | Sources de départ |
|---|---|---|---|
| Kanata | Le Canada | 7 j | canada.ca (IRCC), quebec.ca/nouvelles, ici.radio-canada.ca |
| Amerigo | Les États-Unis | 7 j | whitehouse.gov/news, reuters.com/world/us, travel.state.gov |
| Kamer | Le Cameroun | 7 j | cameroon-tribune.cm, prc.cm, journalducameroun.com |
| IAlpha | L'intelligence artificielle | 3 j | anthropic.com/news, openai.com/news, blog.google/technology/ai, huggingface.co/papers |
| Appius | Mes applications (rappels) | 1 j | l'application elle-même |
| Olympe | Les JO 2028 (Los Angeles, 14 au 30 juillet 2028) | 14 j | la28.org, olympics.com |
| Apollos | GodLogic sur YouTube | 7 j | youtube.com/@godlogicapologetics |
| Théo | Les enseignements de Frère Théodore Andoseh, Fr TA (ZTF Ministry) | 7 j | soundcloud.com/rvcast, podcast Radio Voice of the Cross (Apple), liste de la chaîne ZTF Ministry sur articles4revival.com (non officiel) |
| MentorIA | Luther AI : contenus et buzz (relié à Winning - Luther IA) | 3 j | producthunt.com, theresanaiforthat.com, news.ycombinator.com |

## Consignes (`prompts.ts`)
- **Veille** (donnée à Claude à chaque passage) : un tronc commun (mission, où chercher dans l'ordre, 5 à 7 points, vérification non négociable, explication « En clair » / « Ce que ça implique », format exact lu par l'application) et, par agent, ce qu'il chasse, ses sources prioritaires (sites officiels, médias de référence, chaînes YouTube, réseaux), son filtre et son angle.
- **Vidéo** (NotebookLM, Thème personnalisé) : tirée du même profil ; Luther peut la réécrire dans « Régler », un texte laissé tel quel suit la consigne de départ.
- La zone de chaque agent montre ses deux consignes (« Ce que … a pour consigne »).

## Écrans

| Adresse | Écran | Contenu |
|---|---|---|
| `/agents` | « Veiller. » | Appius en tête (sa reprise la plus grave) ; chaque agent : état (à jour, veille attendue, en retard), point rouge si veille non lue ou épisode non vu. Bouton : « Coller une veille » (l'agent est deviné d'après l'en-tête `[Nom · date]`, ou choisi). |
| `/agents/a/<id>` | Zone de l'agent | Mission, état et rythme ; la dernière veille point par point ; épisodes (lecture sur place) ; veilles d'avant ; ajouter un épisode ; supprimer ; régler. Boutons : « Préparer le podcast », « Coller la veille ». Ouvrir la zone marque la dernière veille lue. |
| `/agents/episodes` | « Regarder. » | Tous les épisodes, du plus récent au plus ancien. |

## Format de la veille collée
```
[IAlpha · 31 déc. 2026]
## Titre du point
En clair : …
Ce que ça implique : …
Source : https://…
```
Une ligne `# Section` (un seul dièse) range les points qui suivent dans cette section. Titres acceptés : `## …`, `1. …`, `**…**`. Champs reconnus sans tenir compte des accents ni du gras (« En clair », « Ce que ça veut dire » ; « Ce que ça implique », « Implication », « Pour moi » ; « Source », « Lien »). Une adresse seule sur sa ligne devient la source. Un texte sans titre devient un seul point « La veille ».

## Préparer le podcast (feuille)
1. Ouvrir le notebook de l'agent (ou NotebookLM la première fois, puis coller l'adresse du notebook pour le garder).
2. Copier les liens (sources de l'agent puis sources de la dernière veille, sans doublon) : « Site web » / « YouTube ».
3. Copier la veille (ou, pour Appius, ses reprises) : « Texte copié ».
4. Copier la consigne : Studio, Résumé audio, personnaliser (format Discussion approfondie, français, « Que doivent aborder les animateurs ? »), Générer.
5. Télécharger le podcast et « Ajouter l'épisode ».

## Épisodes
- Chaque épisode a son **affiche**, dessinée par l'application (emblème de l'agent, titre, date, motif tiré de l'épisode). La toucher lit le podcast dans l'app, ou ouvre NotebookLM s'il n'y est pas encore. Les quatre premiers épisodes (28 déc. 2026) sont des vidéos ; la suite est en audio.
- « Mettre le podcast dans l'app » : le fichier audio (ou vidéo) téléchargé de NotebookLM (50 Mo au plus) est rangé dans l'épisode.
- « L'essentiel » (le résumé en points) est un volet qui s'ouvre et se referme. La barre du bas reste sur toutes les pages.
Fichier audio ou vidéo de 50 Mo au plus (médias du Carnet, §18 : sur l'appareil puis bucket privé), ou lien de partage. Au-delà de 50 Mo : format « Court » de NotebookLM ou lien. Retirer un épisode efface le fichier de l'appareil.

## MentorIA, relié à Winning - Luther IA
- Sa veille a trois sections : `# Propositions de contenu`, `# En buzz dans l’IA`, `# Waouh sur les réseaux` (ce que les gens font de marquant avec l'IA : ce qui captive beaucoup de monde, et aussi ce qui sert aux entrepreneurs et au monde du travail).
- Sa zone montre le rythme de la semaine de Winning - Luther IA (vidéos, LinkedIn : faits / cible) et y mène.
- Chaque idée d'une section de propositions porte « Publiée en vidéo » et « Publiée sur LinkedIn » : le point est marqué publié et le rond suivant de la semaine est coché dans Winning - Luther IA. « Annuler » retire la marque, et la coche si elle est de la semaine en cours.
- L'écran « Cette semaine » de Winning - Luther IA mène à MentorIA, avec le nombre d'idées pas encore publiées de sa dernière veille.

## Appius
- Pour chaque application suivie (`applis.ts`, les portails non compris) : le dernier jour d'activité = la fiche la plus récemment écrite de son préfixe (heure locale) ou le dernier jour avec du temps au point du rapport (DDEWG, PA, BR, CL, PWO, DON-DIEU).
- Au-delà du seuil (1 jour pour RDQD, Prier, Bible, Compte-rendu ; 3 pour Dévorer ; 7, 14 ou 30 pour les autres) : **rappel** ; au-delà de 2 seuils : **reprise** ; au-delà de 4 : **sévère** (carte d'encre). Jamais ouverte : un rappel, en fin de liste.
- Chaque reprise : un texte ferme, la raison de s'y remettre, un verset (Louis Segond 1910, **à relire**) et le lien vers l'application.

## Tâches programmées proposées (Claude Duet, sur accord de Luther)
Chaque tâche lit les sources de l'agent et envoie la veille dans le format ci-dessus, prête à coller : IAlpha et MentorIA tous les 3 jours ; Kanata, Amerigo, Kamer, Apollos, Théo chaque semaine ; Olympe toutes les 2 semaines ; Appius chaque matin (à partir des données de l'application).
