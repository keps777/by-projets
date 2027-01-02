// Ce que « Mes parents et Moi » écrit en propre (spec §36) : qui je suis, et les jours où nous nous sommes parlé.
import type { Jour } from '@core/types.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { ecrireFiche, lireFiche } from '../commun/donnees.ts';
import { cleDe, PARENTS } from './magasin.ts';
import { familleVide, type Famille, type Parent } from './parents.ts';
import type { Qui } from './modele.ts';

const cle = (suite: string) => cleDe(PARENTS, suite);

export function familleDesParents(): Famille {
  const f = lireFiche<Partial<Famille>>(cle('famille')), vide = familleVide();
  return { pere: { ...vide.pere, ...f?.pere }, mere: { ...vide.mere, ...f?.mere } };
}
export function ecrireParent(q: Qui, champs: Partial<Parent>): void {
  const f = familleDesParents();
  ecrireFiche<Famille>(cle('famille'), { ...f, [q]: { ...f[q], ...champs } });
}

export const echangesAvec = (q: Qui): Jour[] => lireFiche<{ jours: Jour[] }>(cle(`echange:${q}`))?.jours ?? [];
/** « On s'est parlé » : coché ou décoché pour aujourd'hui. */
export function basculerEchangeAvec(q: Qui): void {
  const auj = aujourdhui(), jours = echangesAvec(q);
  ecrireFiche(cle(`echange:${q}`), { jours: jours.includes(auj) ? jours.filter((j) => j !== auj) : [...jours, auj].slice(-400) });
}
