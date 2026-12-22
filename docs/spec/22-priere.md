# §22 — Prier (le temps de prière seul)

Application de la suite (§20) à l'adresse `/priere`. Point du rapport **PA**, mesure `temps`. Fiches `priere:`.
Une famille de temps de prière : **action de grâce** (d'abord), louange, repentance, attente.

## Le temps (le cœur)
- **Le chrono est celui du point PA** de Luther Life (même session que dans l'onglet Jour) : il survit au rechargement et à la fermeture de l'app.
- Accueil : « Commencer à prier » lance le chrono et ouvre l'action de grâce ; « Juste prier, avec le chrono » lance le chrono et l'écran sombre. Aujourd'hui et cette semaine sont affichés (toutes les saisies `temps` du projet du point PA).
- **Écran sombre** (`/priere/temps`) : toujours noir, même en mode jour ; le temps, un verset, ses sujets et ses personnes à toucher (un sujet à ajouter), « Éteindre » (ne reste qu'un chrono très pâle), « Amen ». L'écran reste allumé quand l'appareil l'accepte.
- **Amen** : le chrono s'arrête ; une feuille propose Enregistrer (durée corrigeable en heures et minutes), Reprendre (la pause n'est pas comptée) ou Ne pas enregistrer (deux appuis). Après l'enregistrement, « Annuler » reste possible. Au-delà de 4 h, on prévient que le chrono est peut-être resté lancé. Feuille fermée sans choisir : le temps attend sur l'accueil.
- **Temps déjà fait** : heures, minutes, jour (aujourd'hui, hier ou une date passée).

## Parcours guidés
Un parcours est une suite de mouvements. Chaque mouvement : une courte explication, un verset d'ouverture, des **invitations** (titre, passage, question concrète, phrase de départ), « avec tes mots ». On coche une invitation (+) ou on l'ouvre pour lire le verset et ajouter ses mots. On peut passer un mouvement (« Passer à… ») ou en choisir un par la barre.

| Parcours | Mouvements |
|---|---|
| Action de grâce | Qui Il est · La croix · Aujourd'hui · Des personnes · Ce qui pèse · D'avance |
| Louange | Sa grandeur · Son nom · Avec le ciel |
| Repentance | Sonde-moi · Confesser · Recevoir · Repartir |
| Attente | Le silence · Ses promesses · Persévérer |

- « Aujourd'hui » propose aussi de remercier pour le temps de la rencontre du jour (RDQD, point DDEWG).
- « Des personnes » montre les personnes pour qui je prie ; « D'avance » et « Persévérer » montrent les sujets en attente.
- **Privé** : la zone « Ce qui pèse » et celle de « Confesser » ne sont **jamais enregistrées**. Seul un geste explicite transforme « ce qui pèse » en sujet de prière.

## Psaume du jour
Les mercis cochés forment « Ton psaume », chaque ligne suivie du refrain du Psaume 136. On peut retirer une ligne, le copier, le prier **à voix haute** (une ligne par écran). Une « grâce en 10 secondes » et le « jour difficile » y entrent aussi. Les psaumes des jours passés se relisent dans « Jusqu'ici ».

## Sujets, personnes, « Jusqu'ici »
- Sujets : un champ et Entrée ; « J'ai prié » (daté, une fois par jour) ; les moins portés viennent en premier ; « Dieu a répondu » date l'exaucement (date corrigeable, « comment » facultatif, retour en arrière possible) et propose de revenir remercier.
- Personnes : prénom et cercle ; ce que je demande pour elles ; « J'ai prié ».
- Jusqu'ici : temps (jour, semaine, mois, année, sept derniers jours), ce qu'Il a répondu, les psaumes.

## Avec eux, jour difficile
- Des prières de la Bible (la prière que Jésus enseigne, Anne, David, Marie, Jonas, Daniel, Siméon, le Samaritain, Jésus, Paul) avec des débuts de phrases à compléter.
- « Jour difficile » : Habacuc 3:17-18, une seule grâce, ou « je reste juste là » (chrono), et quelques versets si rien ne vient.

## Textes bibliques
Version **Darby** (celle livrée avec l'app), numérotation française. Les passages cités sont copiés dans `apps/priere/textes.json`, produit depuis `app/public/bible/darby` et **vérifié par un test** ; après avoir ajouté une référence : `REGENERER_TEXTES=1 npx vitest run src/apps/priere`. Certains versets du fichier Darby ont des mots manquants : on ne les cite pas.

## Données
| Fiche | Contenu |
|---|---|
| `priere:sujet:<id>` | texte, date de la demande, jours portés, exaucement (date, comment) |
| `priere:personne:<id>` | prénom, cercle, ce que je demande, jours portés |
| `priere:psaume:<jour>` | les lignes du psaume |

## Laissé pour plus tard
Dictée intégrée (le clavier de l'iPhone la fait), partage direct, lien entre la méditation RDQD du jour et le psaume, rappels propres à l'application.
