# §49 — Mes apps (dans Luther Life)

Un écran de Luther Life, à l'adresse `/apps`, qui regroupe **par thèmes** des liens vers les autres applications du téléphone et vers celles de la suite (§20). Une touche ouvre. Ce n'est pas une application de la suite : pas d'icône propre, pas d'entrée au registre.

## L'écran
- Accès : le bouton « Mes apps » en tête du Fil, et les icônes du dock qui mènent à `/apps`. Coque de Luther Life (barre du bas, nuit par défaut).
- En haut, la **barre de recherche** : sans tenir compte des accents ni des majuscules, sur le nom de l'application ou de son thème, mot par mot. Pendant une recherche, seuls les résultats restent. Une tuile masquée ne sort qu'en mode « Modifier ».
- Dessous, une bande de thèmes : toucher un nom fait défiler jusqu'à lui.
- Chaque thème : une grille de 4 tuiles de front. Une tuile = une **icône** et le nom. La mention « raccourci » signale une tuile qui passe par un raccourci iOS.

## Les icônes
- Applications de la suite : la leur (`/applis/<id>-180.png`).
- Autres applications : la vraie icône, lue à l'affichage sur les serveurs d'Apple (adresses rendues par `itunes.apple.com/lookup`). **Aucun fichier de marque dans le dépôt.** Apple reçoit donc une demande d'image depuis le téléphone, sans adresse d'origine (`no-referrer`).
- Sans icône chez Apple (Réglages, banque, nouveau mail) ou sans application officielle sûre (Higgsfield) : un signe au trait.
- Une tuile ajoutée par toi prend l'icône d'une application connue (même adresse, même nom ou même site) ; sinon ses initiales.
- Hors ligne, ou si une image ne vient pas : les initiales.
- Si une application change d'icône, Apple peut retirer l'ancienne adresse : mettre à jour `icones.ts`.
- Thèmes de départ : IA, Discussion, Mail, Photo et caméra, Réseaux, Travail, Créer, Organisation, Argent, Musique et vidéo, Pratique, puis **Ma suite** (toutes les applications du registre ; une nouvelle y arrive seule).
- Aucun temps n'est compté, rien n'est envoyé.

## « Modifier »
- Toucher une tuile la corrige : nom, adresse ou raccourci, thème, place (« Avancer », « Reculer »), « Masquer », « Supprimer » (deux touches). « Ajouter » au bout de chaque thème.
- « Thème… » : renommer, « Monter », « Descendre », masquer, supprimer (deux touches, avec ses applis). « Nouveau thème » en bas.
- Masqué : gardé, grisé en mode « Modifier », invisible sinon. Un thème sans rien à toucher n'est pas montré.
- « Remettre ce qui a été supprimé » rétablit les thèmes et les liens **d'origine** supprimés. Ce que tu avais ajouté puis supprimé est perdu.

## Les adresses (demande de Luther, 2 janv. 2027 : « que toutes les apps soient cliquables et dirigent vers chaque app »)
Une application web ne peut ouvrir une autre application que par une adresse.

| Sorte | Tuiles d'origine |
|---|---|
| Schéma de l'application | Claude, ChatGPT, Perplexity, WhatsApp, Messages, Messenger, Telegram, Discord, Mail, Gmail, Outlook, Nouveau mail, Photos, TikTok, Instagram, YouTube, LinkedIn, Facebook, X, Snapchat, Drive, Docs, Notion, Zoom, Meet, Teams, Notes, Fichiers, Canva, Calendrier, Rappels, Horloge, Wallet, PayPal, Musique, Spotify, Podcasts, Netflix, Plans, Google Maps, Réglages, Santé |
| Site (aucune adresse d'application connue) | Gemini, Grok, NotebookLM, CapCut, Higgsfield |
| Raccourci iOS (idem, et pas de site) | Appareil photo, Téléphone, FaceTime, Calculatrice, Ma banque, Safari |

- **Fiabilité.** Les adresses `whatsapp://app`, `tg://`, `comgooglemaps://`, `mailto:`, `sms:` et `shortcuts://` viennent des éditeurs. Les autres viennent surtout de listes tierces, non garanties ; `claude://`, `chatgpt://` et `perplexity-app://` sont les moins sûres. **Rien n'a été essayé sur un vrai iPhone.**
- « Ma suite » ouvre l'application **dans Luther Life** (son icône d'écran d'accueil ne peut pas être appelée) ; on revient par le geste « retour ».
- Permis : les adresses des portails (§37), les applications de la suite, les raccourcis et le schéma d'une autre application (tapé par toi). Refusés à la saisie **et** à l'affichage : `javascript:`, `data:`, `file:`, `blob:`, `vbscript:`, `about:`, `intent:` et les autres schémas du navigateur, les identifiants dans une adresse, les espaces.

## 49.6 Si l'application ne s'ouvre pas
Quand une tuile vise une application et que la page est toujours au premier plan 1,6 s après la touche, une feuille demande « … ne s'est pas ouverte ? » :
- **Ouvrir le site** (quand il en existe un, et tant que la tuile garde son adresse d'origine) ;
- **Passer par un raccourci** : la tuile devient « raccourci » (noté comme une correction à toi) et l'explication s'ouvre ;
- **Fermer**.
Elle se retire seule si l'application finit par s'ouvrir.

## Les raccourcis
« Créer les raccourcis » explique, une fois pour toutes : copier le nom voulu (« Ouvrir Appareil photo »), ouvrir un nouveau raccourci (`shortcuts://create-shortcut`), ajouter l'action « Ouvrir l'app », choisir l'application, donner au raccourci **exactement** ce nom. Les libellés d'iOS peuvent varier un peu d'une version à l'autre.

## Données
Fiches `portails:apps:` (`theme:<id>`, `lien:<id>`, `ordre:themes`, `ordre:liens:<thème>`), séparées de celles des portails. Seul ce que tu changes est écrit ; le reste vient de l'application. Aucune table. Hors ligne comme le reste.

## Code
`app/src/screens/apps/` ; logique pure dans `logique.ts`, `adresses.ts`, `guet.ts` et `icones.ts`. Parcours : `app/e2e/mes-apps.spec.ts`.
