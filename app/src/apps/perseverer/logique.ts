// Persévérer (spec §35) : depuis quand sans nouvelles, qui est à l'écart, retirer quelqu'un. Fonctions pures.
import { ecartJours } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { duree } from './dates.ts';
import type { Frere, Note } from './modele.ts';

export interface Etat {
  frere: Frere;
  /** Dernières nouvelles (notées à la main ou présence à une rencontre), sinon null. */
  derniere: Jour | null;
  /** Jours écoulés depuis ces nouvelles, à défaut depuis l'ajout. */
  jours: number;
  ecart: boolean;
}

export function derniereNouvelle(f: Frere, notes: Note[], auj: Jour): Jour | null {
  const jours = [...f.nouvelles, ...notes.filter((n) => n.presents.includes(f.id)).map((n) => n.jour)].filter((j) => j <= auj);
  return jours.length ? jours.reduce((a, b) => (b > a ? b : a)) : null;
}

export function etatDe(f: Frere, notes: Note[], auj: Jour): Etat {
  const derniere = derniereNouvelle(f, notes, auj);
  const jours = Math.max(0, ecartJours(derniere ?? f.ajoute, auj));
  return { frere: f, derniere, jours, ecart: jours >= f.rythme };
}

/** Du plus en retard (par rapport à son rythme) au plus récemment vu. */
export function etats(freres: Frere[], notes: Note[], auj: Jour): Etat[] {
  return freres.map((f) => etatDe(f, notes, auj))
    .sort((a, b) => b.jours / b.frere.rythme - a.jours / a.frere.rythme || b.jours - a.jours || a.frere.prenom.localeCompare(b.frere.prenom, 'fr'));
}

export function phrase(e: Etat): string {
  if (e.derniere === null) return e.ecart ? `Pas de nouvelles notées depuis ${duree(e.jours)}` : 'Pas encore de nouvelles notées';
  if (e.jours === 0) return 'Des nouvelles aujourd’hui';
  if (e.ecart) return `Pas de nouvelles depuis ${duree(e.jours)}`;
  return e.jours === 1 ? 'Des nouvelles hier' : `Des nouvelles il y a ${duree(e.jours)}`;
}

export const avecNouvelle = (f: Frere, j: Jour): Frere => (f.nouvelles.includes(j) ? f : { ...f, nouvelles: [...f.nouvelles, j].sort() });
export const sansNouvelle = (f: Frere, j: Jour): Frere => ({ ...f, nouvelles: f.nouvelles.filter((x) => x !== j) });
