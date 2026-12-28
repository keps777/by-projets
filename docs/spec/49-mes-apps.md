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

## Les adresses
Une application web ne peut ouvrir une autre application que par une adresse. Trois sortes :

| Sorte | Exemples | Ce qu'on sait |
|---|---|---|
| Site (`https`) | Claude, ChatGPT, TikTok, Drive… (ceux des portails, §37), Facebook, Plans | iOS peut ouvrir l'application ou le site. |
| Schéma | `whatsapp://app`, `tg://`, `googlegmail://`, `ms-outlook://`, `comgooglemaps://`, `mailto:`, `sms:` | Sans l'application, iOS affiche une erreur. |
| Raccourci iOS | Appareil photo, Photos, Téléphone, FaceTime, Mail, Notes, Fichiers, Calendrier, Rappels, Horloge, Calculatrice, Wallet, banque, Safari, Réglages, Santé | `shortcuts://run-shortcut?name=Ouvrir%20…` |

- Vérifié dans la documentation de l'éditeur : les deux adresses `shortcuts://` (Apple), `whatsapp://app` (WhatsApp), le schéma `tg:` (Telegram), `comgooglemaps://` (Google), `mailto:` et `sms:` (Apple). `googlegmail://` n'est documenté ici que par une source tierce (pour écrire un message) ; `ms-outlook://` n'a pas été vérifié.
- **Rien n'a été essayé sur un vrai iPhone.** Une adresse qui ne marche pas se corrige dans « Modifier », au besoin en « Par un raccourci iOS ».
- `sms:` peut ouvrir Messages sur un nouveau message plutôt que sur la liste.
- « Ma suite » ouvre l'application **dans Luther Life** (son icône d'écran d'accueil ne peut pas être appelée) ; on revient par le geste « retour ».
- Permis : les adresses des portails (§37), les applications de la suite, les raccourcis et le schéma d'une autre application (tapé par toi). Refusés à la saisie **et** à l'affichage : `javascript:`, `data:`, `file:`, `blob:`, `vbscript:`, `about:`, `intent:` et les autres schémas du navigateur, les identifiants dans une adresse, les espaces.

## Les raccourcis
« Créer les raccourcis » explique, une fois pour toutes : copier le nom voulu (« Ouvrir Appareil photo »), ouvrir un nouveau raccourci (`shortcuts://create-shortcut`), ajouter l'action « Ouvrir l'app », choisir l'application, donner au raccourci **exactement** ce nom. Les libellés d'iOS peuvent varier un peu d'une version à l'autre.

## Données
Fiches `portails:apps:` (`theme:<id>`, `lien:<id>`, `ordre:themes`, `ordre:liens:<thème>`), séparées de celles des portails. Seul ce que tu changes est écrit ; le reste vient de l'application. Aucune table. Hors ligne comme le reste.

## Code
`app/src/screens/apps/` ; logique pure dans `logique.ts`, `adresses.ts` et `icones.ts`. Parcours : `app/e2e/mes-apps.spec.ts`.
