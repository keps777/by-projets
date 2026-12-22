// Les objectifs : mis de côté, montant par paie, date d'arrivée, postes couverts, route vers l'échéance.
import { ajouterJours, dernierDuMois, moisDe } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { DUREE, paieDepuis, paiesEntre } from './paie.ts';
import type { MoisCle, Objectif, Poste, Versement } from './types.ts';

export const BRIQUES = 25;

export const misDeCote = (o: Objectif, versements: Versement[]): number =>
  o.deja + versements.filter((v) => v.objectif === o.id).reduce((t, v) => t + v.cents, 0);

/** Montant par paie : celui choisi, sinon le reste partagé entre les paies qui viennent d'ici l'échéance. */
export function parPaieVoulu(o: Objectif, mis: number, ref: Jour, depuis: Jour): number {
  const reste = Math.max(0, o.cible - mis);
  if (o.parPaie !== null) return Math.min(o.parPaie, reste);
  const n = paiesEntre(ref, depuis, dernierDuMois(o.echeance)).length;
  // Au dollar supérieur : des montants ronds, et l'objectif est tenu à temps.
  return n > 0 ? Math.min(reste, Math.ceil(reste / n / 100) * 100) : reste;
}

/** La paie à laquelle le montant visé sera atteint ; null si rien n'est mis de côté. */
export function pretLe(o: Objectif, mis: number, parPaie: number, ref: Jour, depuis: Jour): Jour | null {
  const reste = o.cible - mis;
  if (reste <= 0) return depuis;
  if (parPaie <= 0) return null;
  const n = Math.ceil(reste / parPaie);
  return n > 2600 ? null : ajouterJours(paieDepuis(ref, depuis), (n - 1) * DUREE); // au-delà d'un siècle : pas de date
}

/** Les postes couverts, dans l'ordre de la liste. */
export function couverture(postes: Poste[], mis: number): (Poste & { couvert: boolean })[] {
  let cumul = 0;
  return postes.map((p) => { cumul += p.cents; return { ...p, couvert: cumul <= mis }; });
}

export const brique = (cible: number): number => Math.max(1, Math.ceil(cible / BRIQUES));
export const briquesPosees = (cible: number, mis: number): number => (mis >= cible && cible > 0 ? BRIQUES : Math.min(BRIQUES, Math.floor(mis / brique(cible))));
export const pourcent = (mis: number, cible: number): number => (cible > 0 ? Math.min(100, Math.floor((mis * 100) / cible)) : 0);

export interface Suivi { cible: number; mis: number; parPaie: number }

/** Total mis de côté prévu à la date `jour`, au rythme actuel (chaque objectif s'arrête à son montant visé). */
export function totalPrevu(suivis: Suivi[], ref: Jour, depuis: Jour, jour: Jour): number {
  const n = paiesEntre(ref, depuis, jour).length;
  return suivis.reduce((t, s) => t + Math.max(s.mis, Math.min(s.cible, s.mis + s.parPaie * n)), 0);
}

/** Les mois affichés sur la route : du mois courant à la dernière échéance, au plus `nombre`. */
export function etapes(de: MoisCle, a: MoisCle, nombre = 7): MoisCle[] {
  const rang = (m: MoisCle) => Number(m.slice(0, 4)) * 12 + Number(m.slice(5, 7)) - 1;
  const cle = (r: number): MoisCle => `${Math.floor(r / 12)}-${String((r % 12) + 1).padStart(2, '0')}`;
  const debut = rang(de), ecart = Math.max(0, rang(a) - debut);
  const n = Math.min(nombre, ecart + 1);
  return Array.from({ length: n }, (_, i) => cle(debut + (n === 1 ? 0 : Math.round((ecart * i) / (n - 1)))));
}

/** Le mois où la moitié du total visé est atteinte ; null si ce n'est pas prévu. */
export function moitie(suivis: Suivi[], ref: Jour, depuis: Jour): MoisCle | null {
  const visee = suivis.reduce((t, s) => t + s.cible, 0) / 2;
  if (!visee) return null;
  if (suivis.reduce((t, s) => t + s.mis, 0) >= visee) return moisDe(depuis);
  let jour = paieDepuis(ref, depuis);
  for (let i = 0; i < 1300; i++, jour = ajouterJours(jour, DUREE)) {
    if (totalPrevu(suivis, ref, depuis, jour) >= visee) return moisDe(jour);
  }
  return null;
}
