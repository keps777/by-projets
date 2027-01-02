# §45 — Les 4 icônes « JESUS » du dock

Quatre icônes de Luther Life, côte à côte dans le dock de l'iPhone (qui n'en accepte que 4), écrivent **JE · S · U · S**. Toutes ouvrent Luther Life, chacune à un endroit.

**2 janv. 2027 (demande de Luther) :** « JE » ouvre l'application Aujourd'hui au lieu du Fil. L'icône posée reste la même ; le Fil s'atteint par « S » ou « U », onglet « Le Fil ».

**Chaque icône ne porte que ses lettres** : iOS masque les libellés dans le dock, les noms sont écrits sur le fond d'écran. Le même nom est donné à l'iPhone (il s'affiche si l'icône est posée hors du dock).

| Icône | Nom | Page d'installation | Ouvre |
|---|---|---|---|
| JE | Aujourd'hui | `/jesus/je` | `/aujourdhui` (l'application Aujourd'hui, §51) |
| S | Projets | `/jesus/s1` | `/projets` |
| U | Rapports | `/jesus/u` | `/rapports` |
| S | Mes apps | `/jesus/s2` | `/apps` (la zone « Mes apps ») |

## Poser les icônes
- `/jesus` : le mode d'emploi en 3 lignes et les 4 liens dans l'ordre du dock. À ouvrir dans **Safari**.
- `/jesus/<id>` dans Safari : la grande icône, son nom, « Partager, Sur l'écran d'accueil, Ajouter », un lien vers la suivante. L'adresse ne change pas et **aucune connexion n'est demandée**.
- Les liens entre ces pages rechargent toute la page : l'iPhone lit l'icône et le nom dans la page chargée.

## Ouvrir depuis l'icône
- En mode application (« standalone »), `/jesus/<id>` est remplacé par l'écran voulu, puis toute la navigation de Luther Life reste utilisable (portée `/`).
- Sans connexion : écran de connexion, puis l'écran de l'icône.
- L'iPhone traite chaque icône comme une application à part : **une connexion par icône**, et un cache hors ligne propre à chacune.

## Technique
- Liste des 4 icônes : `app/src/screens/jesus/icones.ts` (lue par la page, `vite.config.ts` et le service worker). Page : `PageJesus.svelte`, à la place de l'app.
- Au build, pour chaque icône : `jesus/<id>.html` (la page d'index avec son nom, son `apple-touch-icon` et son manifeste) et `jesus/<id>.webmanifest` (`id` et `start_url` = `/jesus/<id>`, `scope` = `/`).
- Service worker et `vercel.json` servent `jesus/<id>.html` pour `/jesus/<id>`. L'installation de Luther Life et des autres applications ne change pas.
- Icônes : `app/public/jesus/<id>-{180,192,512}.png`, carrées sans coins arrondis. Fond `#f7f7f5`, encre `#111112`, ruban `#d7261e` en haut à droite. Pour une case de 150 px : lettres en Newsreader 600, 76 px pour toutes, ligne de base à 104 px ; ruban de 18 × 42 px.
- Parcours : `app/e2e/jesus.spec.ts`.
