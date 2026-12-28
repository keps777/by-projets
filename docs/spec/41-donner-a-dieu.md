# §41 — Donner à Dieu

> Application de la suite (§20), adresse `/donner-a-dieu`, point du rapport **DON-DIEU** (oui / non et montant).
> Ma dîme et mes offrandes : voir ce qui est à donner, noter un don très vite, tenir mes engagements, relire mon année.

## Principes
- **Aucun paiement** n'est fait par l'application : elle note seulement.
- Dollars canadiens, gardés en **cents** (entiers). **Masqués à l'ouverture de chaque écran** ; « Afficher les montants » les montre. Un champ de correction reste vide (vide : inchangé).
- **Aucune donnée d'exemple**. Tout se corrige et se supprime (deux touches).
- Aucun numéro de compte ou de carte (libellé avec 6 chiffres à la suite refusé).

## Une seule source de vérité avec Finances (§25)
- **Tout don d'argent est une fiche de Finances** (`finances:don:<id>`), qu'il soit noté ici ou là. Marqué ici, il est « donné » dans Finances, et inversement. Aucune copie des montants.
- **Ce qui est à donner** est calculé avec les fonctions de Finances : dîme et offrande de la paie en cours (confirmée, sinon proposée), et les « en attente » (paies confirmées passées ou en avance, dîme sur un autre revenu).
- Une dîme ou une offrande notée avec **« Compter pour ma paie »** (coché d'avance) acquitte ce qui est dû, du plus ancien au plus récent : **une fiche par paie et par genre** (identifiant de Finances), qu'on complète. Le surplus reste sur la dernière. Décoché, ou sans rien de dû : un don libre, à part.
- Un « autre don » noté dans Finances compte comme un don à Dieu.
- **Sans Finances configuré** : on note ses dons de la même façon (ils seront là si la paie est enregistrée plus tard) ; seul le « à donner » demande la paie.

## Rapport (DON-DIEU)
- Chaque don noté, ici **ou dans Finances**, renseigne le point une seule fois : « oui » et le montant, au jour du don.
- Annuler ou supprimer un don retire ce qu'il avait ajouté ; le corriger le remplace ; compléter une paie ajoute seulement la différence, au jour du complément.
- Un registre (`offrir:rapport:<don>`) et des identifiants stables empêchent le double compte entre deux appareils. Les dons déjà notés avant cette application sont repris à la première ouverture.
- Finances appelle cette mise à jour quand elle écrit ou efface un don (seul changement fait dans Finances).

## Écrans
Trois onglets : **Aujourd'hui · Engagements · Mon année**.

| Adresse | Écran |
|---|---|
| `/donner-a-dieu` | « Donner. » : le total à donner maintenant, chaque ligne marquée « donnée » d'une touche ; engagements en cours ; derniers dons. Bouton « Noter un don ». |
| `/donner-a-dieu/noter`, `…/noter/<engagement>` | « Noter. » : montant, Dîme / Offrande / Autre don, compter pour ma paie, engagement, jour (aujourd'hui, hier, autre), « pour quoi, à qui », prière et témoignage (repliés). |
| `/donner-a-dieu/don/<id>` | Corriger ou supprimer un don. Un don lié à une paie garde son genre. |
| `/donner-a-dieu/engagements` | « Tenir. » : en cours, puis tenus. Bouton « Nouvel engagement ». |
| `/donner-a-dieu/engagement/<id>` | Ce qui est donné sur ce qui est visé, prière, témoignage, les dons ; « Noter un don pour ça », « C'est tenu ». |
| `/donner-a-dieu/engagement/nouveau`, `…/<id>/modifier` | Promesse, projet d'offrande ou intention ; titre, montant visé et échéance facultatifs, prière, témoignage ; suppression. |
| `/donner-a-dieu/annee` | « Rendre grâce. » : total de l'année (dîme, offrandes, autres), douze mois, les dons mois par mois, « Ce que Dieu a fait » (témoignages). |

## Données propres (`offrir:`)
Seulement ce que Finances ne sait pas faire : `don:<id du don>` (engagement, prière, témoignage), `eng:<id>` (engagement), `rapport:<id du don>` (registre du rapport). Un don pour un engagement est compté à part de la dîme et de l'offrande de la paie (« Compter pour ma paie » n'est pas proposé). Supprimer un engagement garde les dons.

## Limites
- Un montant saisi à la main au point DON-DIEU n'est pas reconnu : il s'ajoute aux dons notés.
- Pas de rappel par notification.
