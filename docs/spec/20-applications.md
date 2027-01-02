# §20 — La suite d'applications

Une seule base de code (`app/`), une seule base de données (Supabase « by-projects »), **une seule mise en production**.
Chaque application s'ajoute à part sur l'écran d'accueil de l'iPhone (ouvrir son adresse dans Safari, Partager, « Sur l'écran d'accueil ») ; iOS demande alors une connexion par application, une seule fois.

| Application | Adresse | Point du rapport | Spec |
|---|---|---|---|
| Aujourd'hui | `/aujourdhui` | — | §51 |
| RDQD | `/rdqd` | DDEWG | §21 |
| Prier | `/priere` | PA | §22 |
| Dévorer | `/lire` | CL | §23 |
| Compte-rendu | `/compte-rendu` | tous | §24 |
| Finances | `/finances` | — | §25 |
| Jeûner | `/jeuner` | — | §26 |
| Donner | `/donner` | — | §27 |
| Mes papiers | `/papiers` | — | §28 |
| Winning - General | `/winning` | — | §29 |
| Winning - Muslim | `/winning-muslim` | — | §30 |
| Winning - Family | `/winning-famille` | — | §31 |
| Discipleship | `/disciple` | — | §32 |
| Actions évangéliques | `/actions` | — | §33 |
| Winning - EN VRAI | `/servir` | — | §34 |
| Persévérer | `/perseverer` | — | §35 |
| Bâtir | `/batir` | — | §36 |
| Demander | `/demander` | — | §37 |
| Parler | `/parler` | — | §37 |
| Publier | `/publier` | — | §37 |
| Travailler | `/travailler` | — | §37 |
| Créer | `/creer` | — | §37 |
| Bible | `/ma-bible` | BR | §38 |
| Retraites | `/retraites` | — | §39 |
| Ensemble | `/ensemble` | PWO | §40 |
| Donner à Dieu | `/donner-a-dieu` | DON-DIEU | §41 |
| Winning - Luther IA | `/winning-luther-ia` | — | §42 |
| Assemblée de maison | `/assemblee` | — | §43 |
| Agents IA | `/agents` | — | §44 |
| Dormir | `/dormir` | — | §50 |

## Règles communes
- **Thème « Le Signet »** : papier et encre, un seul rouge (« tu es ici »), un verbe en grand titre, un seul bouton noir en bas, des filets plutôt que des cadres, aucun halo ni dégradé. Jour / nuit suivent le réglage Apparence (nuit par défaut). Titres et Écriture en Newsreader, interface en Geist.
- **Données** : aucune table ajoutée. Le temps et les mesures vont dans le point du rapport de l'application (le rapport de Luther Life les voit). Le reste est rangé en **fiches** : notes cachées (`source_label` préfixé `rdqd:`, `priere:`, `lire:`, `rendu:` ou celui de l'application (`apps/commun/donnees.ts`), `texte` en JSON), absentes du Carnet et du PDF. Elles sont numérotées à part (à partir de 1 000 000 000) : elles ne trouent pas la numérotation du Carnet (§18).
- **Hors ligne** : comme Luther Life (cache local, envoi au retour du réseau).
