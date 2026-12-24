# §34 — Servir

Servir Dieu avec EN VRAI (quiz et courts films pour les étudiants). Adresse `/servir`, fiches `servir:`. Onglets : **Semaine**, **Épisodes**, **Personnes**, **Cahier**. Thème « Le Signet » en relief (§20). L'application part vide.

## Règles
- **Rien ne part tout seul** : répondre veut dire copier le texte, ouvrir la feuille de partage ou ouvrir `wa.me` sans numéro. C'est toi qui choisis le destinataire et qui envoies.
- **Aucun détail sensible** : un prénom, une étape, un prochain pas. Ni numéro, ni santé, ni famille. Les écrans de saisie le rappellent.
- Supprimer une personne efface aussi ses conversations du cahier (le temps compté au rapport, anonyme, reste).

## Semaine (`/servir`)
- Titre « Qui attend ta réponse ? » (« Personne n'attend » quand c'est le cas).
- **L'escalier** en relief à quatre marches : ont reçu, ont répondu, discutent (avec toi), rencontré. Chaque marche compte les personnes arrivées là **ou plus loin**. On peut corriger un chiffre pour la semaine (du lundi au dimanche) en touchant l'escalier ; un champ vide suit de nouveau les personnes. La semaine suivante repart des personnes ; les chiffres corrigés de la semaine passée restent lisibles dans le volet.
- Un pion à l'initiale sur chaque marche où quelqu'un se trouve (la personne qui attend depuis le plus longtemps d'abord).
- **Qui attend depuis le plus longtemps** : prénom, durée, sa question ; le nombre des autres qui attendent.
- Touches Écrire, Vocal, Versets ; bouton « Répondre à {prénom} ».
  - *Écrire* : un brouillon, un verset à ajouter, puis WhatsApp, Partager ou Copier ; « J'ai répondu » retire l'attente ; « Noter la conversation » ouvre le formulaire.
  - *Vocal* : quatre repères avant d'enregistrer dans WhatsApp ; « J'ai envoyé mon vocal ». L'application n'enregistre aucun son.
  - *Versets* : quelques versets (Louis Segond 1910) par sujet, à copier ou à mettre dans la réponse.
- Sans attente : touches Conversation, Personne, Versets ; bouton « Noter une personne ».

## Épisodes (`/servir/episodes`)
- Étapes **Idée, Écrit, Tourné, En ligne**. Le plateau en relief empile un palet par épisode à chaque poste (au-delà de cinq, le nombre est écrit) ; l'étape du prochain épisode à sortir est marquée.
- Liste : titre, genre (film, quiz, autre) et public, date visée ou étape, barre à quatre segments. Non sortis d'abord (date visée, puis les plus avancés).
- Créer, modifier, faire avancer d'une étape, supprimer (deux touches). Un épisode en ligne avec un lien peut être partagé ou copié.

## Personnes (`/servir/personnes`)
- **Pour qui prier ce soir** : trois prénoms, ceux pour qui la prière est la plus ancienne ; « Choisir » permet de les changer pour le soir. Toucher un prénom note la prière (retouchable).
- **Le prochain pas** : une ligne par personne, par date ; ceux qui attendent une réponse comptent comme « aujourd'hui », les sans-date à la fin.
- Fiche : prénom, étape (a reçu, a répondu, discute avec toi, rencontré), prochain pas, date facultative, « attend ta réponse » avec sa question et depuis quand.

## Cahier (`/servir/cahier`) et après la conversation (`/servir/retour`)
- Formulaire : avec qui (ou un nouveau prénom), Veut continuer / A une question / Pas maintenant, ce que j'ai entendu, ce que j'ai dit, le prochain pas, le jour prévu, « nous nous sommes vus », minutes à compter au rapport (facultatif, point EVANG).
- Une nouvelle conversation met à jour la personne : prochain pas, jour, attente (seulement si sa question est notée), étape au moins « discute » (sauf « Pas maintenant ») ou « rencontré ». Corriger une ancienne conversation ne change pas l'attente ; seule la plus récente change le prochain pas.
- Cahier : la pile en relief (une tranche par conversation, couleur selon la suite), l'historique, chaque page corrigeable ou supprimable.

## Données
Fiches `servir:p:` (personnes), `servir:e:` (épisodes), `servir:c:` (conversations), `servir:s:<lundi>` (chiffres corrigés), `servir:soir` (choix du soir). Aucune table ajoutée.

## Pas fait
Rappels par notification (il faudrait un travail côté serveur), enregistrement de la voix, envoi de messages.
