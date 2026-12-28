// Logique pure de « Ensemble » (spec §40) : qui l'on voit ce soir, ce qu'on porte, l'anneau d'une personne.
import { ajouterJours, ecartJours, jourSemaine, lundiDe, JOURS_LONGS } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import type { Personne, Seance, Sujet } from './modele.ts';

export const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;
export const initiale = (nom: string) => nom.trim().charAt(0).toUpperCase() || '·';
/** L'initiale d'un sujet : celle de la personne, sinon de son premier mot (article mis à part). */
export const lettreSujet = (texte: string, nom = '') => initiale(nom || texte.replace(/^[«"\s]*((les?|la|une?|des|mon|ma|mes)\s+|l[’'])?/i, ''));
/** « Paul », « Paul et Sarah », « Paul, Sarah et Marc ». */
export const liste = (noms: readonly string[]) => (noms.length < 2 ? noms[0] ?? '' : `${noms.slice(0, -1).join(', ')} et ${noms.at(-1)}`);

export const ceSoir = (personnes: readonly Personne[], auj: Jour) => personnes.filter((p) => p.jour === jourSemaine(auj));

const dernier = (s: Sujet) => s.prie.reduce((m, j) => (j > m ? j : m), '');
const proche = (s: Sujet, auj: Jour) => (s.echeance && s.echeance >= auj ? s.echeance : '9999');

/** Les sujets à porter : ouverts, pas encore priés ce jour ; les siens d'abord, puis l'échéance, puis les plus oubliés. */
export function aPorter(sujets: readonly Sujet[], avec: readonly string[], auj: Jour): Sujet[] {
  const sien = (s: Sujet) => (s.pour.some((p) => avec.includes(p)) ? 0 : 1);
  return sujets.filter((s) => !s.exauce && !s.prie.includes(auj))
    .sort((a, b) => sien(a) - sien(b) || proche(a, auj).localeCompare(proche(b, auj)) || dernier(a).localeCompare(dernier(b)) || a.cree.localeCompare(b.cree));
}

/** Le repère à droite d'un sujet : « J−7 » avant l'échéance, « Nouveau », sinon les jours portés. */
export function repere(s: Sujet, auj: Jour): string {
  if (s.echeance && s.echeance >= auj) return s.echeance === auj ? 'Aujourd’hui' : `J−${ecartJours(auj, s.echeance)}`;
  if (!s.prie.length) return 'Nouveau';
  return `${Math.max(1, ecartJours(s.cree, auj))} j`;
}

export type Part = 'plein' | 'vide' | 'ici';
export interface Anneau { parts: Part[]; faits: number; sur: number; unite: string }

/**
 * Les 8 derniers rendez-vous (son jour, sinon les semaines) priés ensemble, puis celui en cours.
 * Ne comptent que ceux qui suivent son arrivée (ou la première prière avec elle).
 */
export function anneau(p: Personne, seances: readonly Seance[], auj: Jour): Anneau {
  const jours = seances.filter((s) => s.avec.includes(p.id)).map((s) => s.jour);
  const depuis = jours.reduce((m, j) => (j < m ? j : m), p.cree);
  const hebdo = p.jour === undefined;
  const courant = hebdo ? lundiDe(auj) : ajouterJours(auj, -((jourSemaine(auj) - p.jour! + 7) % 7));
  const prie = (d: Jour) => (hebdo ? jours.some((j) => lundiDe(j) === d) : jours.includes(d));
  // Un jour fixe passé cette semaine : il compte déjà parmi les huit, et le prochain devient « en cours ».
  const cible = !hebdo && courant < auj ? ajouterJours(courant, 7) : courant;
  const passes = Array.from({ length: 8 }, (_, i) => ajouterJours(cible, (i - 8) * 7));
  const comptes = passes.filter((d) => (hebdo ? d >= lundiDe(depuis) : d >= depuis));
  const faits = comptes.filter(prie).length;
  return {
    parts: [...passes.map((d): Part => (prie(d) ? 'plein' : 'vide')), prie(cible) ? 'plein' : 'ici'],
    faits, sur: comptes.length, unite: hebdo ? 'semaine' : JOURS_LONGS[p.jour!]
  };
}

export function phraseAnneau(a: Anneau): string {
  if (!a.sur) return a.parts.at(-1) === 'plein' ? 'Première prière ensemble, c’est fait' : 'Première prière ensemble à venir';
  const s = a.sur > 1 ? 's' : '';
  return `${a.faits} ${a.unite}${s} sur ${a.sur}, ensemble`;
}
