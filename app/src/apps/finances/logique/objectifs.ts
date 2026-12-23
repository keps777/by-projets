// Les objectifs : mis de côté, montant requis par paie, à l'heure ou en retard, postes, route.
import { ajouterJours, dernierDuMois, moisDe } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { DUREE, paieDepuis, paiesEntre } from './paie.ts';
import type { MoisCle, Objectif, Poste, Versement } from './types.ts';

export const BRIQUES = 25;

export const misDeCote = (o: Objectif, versements: Versement[]): number =>
  Math.max(0, o.deja + versements.filter((v) => v.objectif === o.id).reduce((t, v) => t + v.cents, 0));

/** Paies qui viennent d'ici la fin du mois visé. */
export const paiesRestantes = (o: Objectif, ref: Jour, depuis: Jour): number => paiesEntre(ref, depuis, dernierDuMois(o.echeance)).length;

/** Ce qu'il faut par paie pour tenir l'échéance, au dollar supérieur ; 0 s'il n'y a plus de paie avant. */
export function requisParPaie(o: Objectif, mis: number, ref: Jour, depuis: Jour): number {
  const reste = Math.max(0, o.cible - mis);
  const n = paiesRestantes(o, ref, depuis);
  return n > 0 ? Math.min(reste, Math.ceil(reste / n / 100) * 100) : 0;
}

/** Montant prévu par paie : celui choisi, sinon le requis. */
export function parPaieVoulu(o: Objectif, mis: number, ref: Jour, depuis: Jour): number {
  if (o.parPaie !== null) return Math.min(o.parPaie, Math.max(0, o.cible - mis));
  return requisParPaie(o, mis, ref, depuis);
}

/** La paie à laquelle le montant visé sera atteint ; null si rien n'est mis de côté. */
export function pretLe(o: Objectif, mis: number, parPaie: number, ref: Jour, depuis: Jour): Jour | null {
  const reste = o.cible - mis;
  if (reste <= 0) return depuis;
  if (parPaie <= 0) return null;
  const n = Math.ceil(reste / parPaie);
  return n > 2600 ? null : ajouterJours(paieDepuis(ref, depuis), (n - 1) * DUREE); // au-delà d'un siècle : pas de date
}

export type EtatObjectif = 'atteint' | 'heure' | 'retard' | 'echu';
export interface Projection {
  etat: EtatObjectif;
  requis: number; prevu: number;
  pret: Jour | null;
  /** Mois de retard sur l'échéance ; null si aucune date n'est prévisible. */
  moisRetard: number | null;
  /** Ce qu'il faudrait ajouter par paie pour revenir à l'heure. */
  supplement: number;
}

const rang = (m: MoisCle) => Number(m.slice(0, 4)) * 12 + Number(m.slice(5, 7)) - 1;

export function projeter(o: Objectif, mis: number, ref: Jour, depuis: Jour, jour: Jour): Projection {
  const requis = requisParPaie(o, mis, ref, depuis);
  const prevu = parPaieVoulu(o, mis, ref, depuis);
  const pret = pretLe(o, mis, prevu, ref, depuis);
  const base = { requis, prevu, pret, moisRetard: null, supplement: 0 };
  if (mis >= o.cible) return { ...base, etat: 'atteint' };
  if (dernierDuMois(o.echeance) < jour) return { ...base, etat: 'echu' };
  if (pret && pret <= dernierDuMois(o.echeance)) return { ...base, etat: 'heure' };
  return { ...base, etat: 'retard', moisRetard: pret ? rang(moisDe(pret)) - rang(o.echeance) : null, supplement: Math.max(0, requis - prevu) };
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
  const cle = (r: number): MoisCle => `${Math.floor(r / 12)}-${String((r % 12) + 1).padStart(2, '0')}`;
  const debut = rang(de), ecart = Math.max(0, rang(a) - debut);
  const n = Math.min(nombre, ecart + 1);
  return Array.from({ length: n }, (_, i) => cle(debut + (n === 1 ? 0 : Math.round((ecart * i) / (n - 1)))));
}
