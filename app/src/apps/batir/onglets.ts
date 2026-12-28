import { base, genre } from './magasin.ts';
import { mariage } from './depot.ts';
import { cibleTitre } from './compagne.ts';
import { ongletsDuLien } from './liens.ts';

/** Les onglets de la personne choisie : ceux de son lien, sinon ceux d'origine. */
export function onglets(actif: string) {
  const g = genre(), cible = g === 'compagne' ? mariage().cible : undefined;
  const liste: [string, string][] = g ? ongletsDuLien(g, cible ? cibleTitre(cible) : '')
    : [['', 'Aujourd’hui'], ['connaitre', 'Connaître'], ['promesses', 'Promesses'], ['moments', 'Moments']];
  return liste.map(([chemin, label]) => ({ href: chemin ? `${base()}/${chemin}` : base(), label, actif: chemin === actif }));
}
