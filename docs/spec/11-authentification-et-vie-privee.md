# §11 — Authentification et vie privée

> Fait partie de la spécification v2. Index : [`../02-specification.md`](../02-specification.md)

- **Connexion par e-mail et mot de passe** (Supabase Auth). Mot de passe d'au moins 12 caractères. L'inscription demande le **prénom**, qui devient le titre « {Prénom} Life ».
- **Un seul utilisateur en v1.** L'inscription n'est ouverte que le temps de créer le compte, puis elle est fermée.
- **Un seul e-mail possible : « Mot de passe oublié ? »** (décision du 22 déc. 2026). Aucune confirmation d'adresse, aucun rappel, aucune donnée de l'app par e-mail. L'écran de connexion envoie, à la demande, un lien Supabase à usage unique. Le lien ouvre l'app dans le navigateur, qui demande le nouveau mot de passe (12 caractères au moins) puis ouvre la session ; les jetons sont retirés de l'adresse dès la lecture. Un lien expiré ou déjà utilisé est annoncé. Le service d'envoi intégré de Supabase ne livre qu'aux adresses des membres de l'organisation, avec un très petit quota horaire : pour une autre adresse, configurer un SMTP. L'ancien mot de passe n'est jamais retrouvé, seulement remplacé.
- **Règles d'accès par ligne** sur toutes les tables : chaque utilisateur lit et écrit uniquement ses lignes. La clé de service n'est utilisée que par les fonctions du serveur.
- Aucun traceur ni statistique d'usage. Polices hébergées par l'app. Journal d'erreurs **sans contenu personnel**.
- **Export complet** des données (JSON) et **suppression du compte** sur demande, depuis les Réglages (Loi 25 du Québec et RGPD).

## Précisions issues de la construction (5 oct. 2026)
- La base elle-même refuse un deuxième compte (déclencheur sur `auth.users`) : l'inscription reste fermée même si le réglage du tableau de bord est oublié.
