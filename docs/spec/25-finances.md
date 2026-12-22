# §25 — Finances

> Application de la suite (§20), adresse `/finances`. Gérer mon argent : savoir, décider, tenir.
> Priorités : répartir chaque paie (toutes les deux semaines) en enveloppes, noter une dépense très vite, avancer vers les objectifs (mariage et maison en juin 2028, fonds d'urgence), dîme et offrandes.

## Principes
- Dollars canadiens ; **tout montant est stocké en cents** (entiers). Affichage « 1 250 $ », « 12,50 $ ».
- **Aucun numéro de compte ou de carte** : aucun champ prévu pour cela, et un libellé contenant une longue suite de chiffres (6 ou plus) est refusé.
- « Puis-je ? » est un **simple calcul** sur les chiffres saisis, jamais un conseil financier ; l'écran le dit.
- Aucune donnée au départ. Tout se crée, se corrige et se supprime.
- Discipline avec grâce : un dépassement se dit, sans reproche.
- Onglets : **Aujourd'hui**, **Projets**, **Cahier**, **Parcours**.

## La paie
- Une date de paie connue (passée ou à venir) fixe le rythme : une paie tous les 14 jours. La **période** court d'une paie à la veille de la suivante.
- Réglages : date d'une paie, montant habituel, dîme (pourcentage de la paie, 10 % au départ), offrande (montant fixe par paie).

## Répartition (jour de paie)
La paie se partage en quatre, dans cet ordre :
1. **Donner** : dîme + offrande.
2. **Objectifs** : montant par paie de chaque objectif.
3. **Charges** : les factures qui tombent dans la période.
4. **À vivre** : les enveloppes (ex. nourriture, transport, libre), chacune avec un montant par paie.

Le reste non réparti (ou le manque) est affiché. Chaque montant de la paie en cours peut être ajusté. **Valider** fige la répartition et met de côté les montants des objectifs (revalider remplace, sans compter deux fois). Une répartition qui dépasse la paie ne se valide pas. Si une facture ou un objectif est ajouté après la validation, l'écran propose de recalculer.

## Aujourd'hui
- « Tu peux dépenser » : (enveloppes de la période − dépenses d'avant aujourd'hui) ÷ jours restants (aujourd'hui compris), moins les dépenses du jour. Une roue montre les 14 jours de la période, le jour actuel en rouge.
- Le reste de chaque enveloppe (cylindre), la prochaine paie, le don à faire.
- Boutons : **Puis-je ?** et **Noter une dépense**.
- Premier lancement : saisir la paie, puis les enveloppes. Noter une dépense marche dès le début.

## Noter une dépense
Gros montant, clavier à l'écran (le clavier physique marche aussi), choix de l'enveloppe, raccourcis tirés des dépenses fréquentes, libellé facultatif. Depuis le Cahier, une dépense se corrige (montant, enveloppe, libellé, date) ou se supprime.

## Puis-je ?
On saisit un montant et l'enveloppe d'où le prendre. Réponse arithmétique :
- « Oui. » si l'enveloppe suffit ; « Oui, mais serré. » si l'ensemble des enveloppes suffit ; « Pas cette fois. » sinon (avec le manque).
- Effet sur le montant par jour ; si le montant dépasse les enveloppes, le retard approximatif que prendraient les objectifs si la somme en était retirée.

## Projets (objectifs)
- Objectif : nom, genre (maison, mariage, urgence, autre), montant visé, échéance (mois), déjà mis de côté, montant par paie (facultatif ; sinon calculé : reste ÷ paies jusqu'à l'échéance, au dollar supérieur).
- La maison en 25 briques (une brique = 1/25 du montant visé) ; une barre par objectif.
- Détail : montant atteint, par paie, mois où ce sera prêt ; **postes** (ex. salle, alliances), couverts dans l'ordre de la liste par la somme mise de côté ; ajouter ou retirer une somme ; historique.

## Donner
- Dîme et offrande de la paie en cours, à marquer données (et à annuler). Autre don libre possible.
- Total donné dans l'année ; deux anneaux (un segment par paie de l'année) : dîme et offrandes.

## Le point
Sur la période précédente : dîme, offrandes, objectifs, chaque enveloppe (prévu / réel). Question « Qu'est-ce que tu changes ? » : une proposition tirée d'un dépassement (ajuste l'enveloppe) ou un texte libre. **Clore cette paie** garde la réponse.

## Cahier
- **Dépenses** : total depuis la dernière paie sur le prévu, barres par jour, liste.
- **Calendrier** : quatre semaines ; factures, paies, dons (dimanche suivant la paie). Si le solde courant est connu, courbe du solde prévu et point le plus bas. Prochaine échéance.
- **Factures** : nom, montant, rythme (chaque mois, chaque paie, chaque année, une fois), première date ; marquer payée.

## Parcours
- « La route vers … » : somme mise de côté prévue à plusieurs dates jusqu'à la dernière échéance, au rythme actuel ; montant à chaque paie ; mois où la moitié est atteinte.
- **Mon état** : (solde courant + objectifs) − dettes ; variation depuis le mois précédent ; six mois ; soldes et dettes (nom, montant, date limite) mis à jour à la main.

## Données
Fiches préfixées `finances:` : `reglages`, `env:<id>`, `fac:<id>`, `payee:<facture>:<jour>`, `obj:<id>`, `vers:<id>`, `dep:<id>`, `paie:<jour>`, `don:<id>`, `solde:<jour>`. Calculs purs et testés dans `app/src/apps/finances/logique/`.

## Plus tard
Rappels par notification (paie, dîme, facture) : demandent un travail côté serveur, non faits.
