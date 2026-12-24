# §37 — Les portails (Demander, Parler, Publier, Travailler, Créer)

Cinq applications de la suite (§20). Chacune rassemble des liens vers les autres applications du téléphone derrière **une intention**. Elles n'envoient jamais rien à ta place : elles copient, ouvrent, et se souviennent de ce que tu y notes.

## Commun aux cinq
- Coque en relief, un verbe en petit, une question en grand, **une grande image en volume** dessinée d'après tes données, un seul bouton noir en bas, **aucun onglet**.
- Aucune personne, aucun travail, aucune idée n'est fourni d'avance. Les **outils par défaut** (adresses publiques) sont là dès la première ouverture.
- Sous-pages : `/<portail>/ajouter` (ajouter une appli) et `/<portail>/lien/<id>` (la corriger).
- Données : fiches `portails:` (`lien:`, `modele:`, `proche:`, `idee:`, `publication:<jour>`, `sujet`, `travail:`, `reunion:`, `creation:`). Aucune table. Hors ligne comme le reste. Le temps passé n'est pas compté au rapport.
- Le brouillon de Demander, l'IA et le réseau choisis restent sur l'appareil (`localStorage`).

## Les liens
- Chaque outil peut être ajouté, renommé, corrigé, déplacé vers un autre portail et supprimé (« Modifier » au-dessus des touches). Un outil par défaut corrigé ou supprimé est gardé sous forme de fiche ; « Remettre les outils d'origine » rétablit ceux qui ont été retirés.
- **Adresses permises** : `http`, `https`, `tel`, `mailto`, `sms` et les schémas d'applications connus (`whatsapp:`, `tg:`, `fb-messenger:`, `facetime:`, `instagram:`, `linkedin:`, `youtube:`, `googlegmail:`, `googledrive:`, `googledocs:`, `notion:`, `zoomus:`, `zoommtg:`, `msteams:`, `canva:`, `capcut:`, `claude:`, `chatgpt:`…). Tout le reste (`javascript:`, `data:`, `file:`, `blob:`, inconnu) est refusé à la saisie **et** à l'affichage. Sans schéma, `https://` est ajouté. Une adresse avec identifiant et mot de passe est refusée.
- Ouverture avec `rel="noopener noreferrer"`. Aucun logo de marque : les signes au trait.
- « Ajouter » montre la nouvelle touche en volume avant de l'ajouter. Les portails sont fixes : on ne peut pas en créer un nouveau.

## Demander — « Que veux-tu savoir ? »
- La feuille (pile de papier) : la demande écrite une seule fois.
- Envoyer à : Claude, ChatGPT, Gemini, Grok, NotebookLM (et les IA ajoutées). La touche choisie est rouge.
- Bouton : **Copier et ouvrir <IA>** (copie le texte puis ouvre le site) ; sans texte, **Ouvrir <IA>**. Rien n'est mis dans l'adresse.
- **Modèles** : créer, corriger, supprimer. Toucher un modèle le joint à la demande (« + ton modèle « X » »). Si le modèle contient `{demande}`, la demande prend sa place ; sinon elle suit le modèle.

## Parler — « À qui penses-tu ? »
- La table : « Toi » au centre, chacun sur son cercle (1 très proches, 2 proches, 3 à ne pas perdre). Toucher un jeton choisit la personne.
- Fiche d'une personne : prénom, cercle, téléphone (facultatif), dernier contact, note. Créer, corriger, supprimer.
- **En rouge : celle qu'on n'a pas contactée depuis le plus longtemps** (jamais noté passe avant toute date ; personne en rouge si tout le monde a été contacté aujourd'hui). C'est elle qui est choisie à l'ouverture. La table assoit quinze personnes ; « Mes proches », en bas, les liste toutes.
- Écrire et Vocal : `https://wa.me/<numéro>` si le numéro a son indicatif (`+…` ou `00…`), sinon Messages (`sms:`) pour Écrire ; Vocal demande alors l'indicatif. Appeler : `tel:`. Sans numéro, la touche ouvre la fiche. **Rien n'est jamais envoyé** : l'application ouvre, tu écris.
- « On s'est parlé aujourd'hui » note le contact (annulable).
- Mes messageries : WhatsApp, Telegram, Messages, Messenger.

## Publier — « Tu viens pour quoi ? »
- Trois portes : **Publier**, **Répondre**, **Regarder** ; la porte choisie est ouverte, avec son point rouge.
- Ta semaine (lundi à dimanche) : tu coches les jours où tu as publié (aujourd'hui et avant).
- Publier : tes idées (créer, corriger, supprimer, jour prévu facultatif). L'idée du jour (sinon la plus ancienne non publiée) est sur la carte d'encre. Bouton **Copier l'idée et ouvrir <réseau>**. « C'est publié » coche aujourd'hui et range l'idée.
- Répondre : bouton **Ouvrir <réseau> pour répondre**.
- Regarder : tu écris d'abord ce que tu viens voir ; bouton **Copier le sujet et ouvrir <réseau>**.
- Réseaux : TikTok, Instagram, LinkedIn, YouTube.

## Travailler — « Reprends où tu étais »
- La pile : les travaux en cours, le dernier repris (ou celui qu'on vient de choisir) au-dessus, son nom écrit dessus. Toucher un dossier le choisit.
- Dans l'ordre : la pile, le travail choisi, les réunions, les outils, puis les autres travaux et les terminés.
- Un travail : nom, lien (facultatif), note « où j'en étais ». Créer, corriger, terminer, rouvrir, supprimer. Bouton **Reprendre** : ouvre le lien et le remet au-dessus.
- Réunions : nom, jour, heure, lien. Celles d'aujourd'hui avec « Rejoindre », puis les suivantes ; les passées sont repliées.
- Outils : Gmail, Drive, Docs, Notion, Zoom.

## Créer — « Sur ton établi »
- L'établi : l'affiche porte le nom de la création choisie, quatre blocs disent son avancement, la bobine compte les créations en cours.
- Une création : nom, atelier, lien (facultatif), échéance (facultative), avancement en quatre crans, note. Créer, corriger, terminer, rouvrir, supprimer. Bouton **Reprendre** : ouvre son lien, sinon son atelier.
- Ateliers : Canva, CapCut, Higgsfield.

## Pas fait
Rappels (ils demanderaient du travail côté serveur), envoi ou lecture de messages, comptage automatique des publications, dictée dans l'application (le micro du clavier de l'iPhone suffit), création d'un nouveau portail.
