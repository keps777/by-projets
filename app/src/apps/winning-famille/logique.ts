// Calculs purs de « Winning Famille » (spec §31) : le geste du jour, la semaine, les dates, l'année.
import type { Jour } from '@core/types.ts';
import { ajouterJours, ecartJours, lundiDe } from '@core/dates.ts';
import { gesteDe, type Chemin, type Date_, type Exauce, type Geste, type Pas, type Proche } from './modele.ts';

export const initiale = (nom: string): string => {
  const mots = nom.trim().split(/\s+/);
  // « Oncle Paul » → P, « Tante Léa » → L : le prénom compte plus que le rôle.
  return (mots[mots.length - 1]?.[0] ?? '?').toLocaleUpperCase('fr');
};

const dernierePriere = (p: Proche): string => p.prie.reduce((m, j) => (j > m ? j : m), '');

/** Les proches, de celui qui attend le plus une prière à celui prié le plus récemment. */
export const aPorter = (l: Proche[]): Proche[] => [...l].sort((a, b) => dernierePriere(a).localeCompare(dernierePriere(b)) || a.cree.localeCompare(b.cree) || a.nom.localeCompare(b.nom, 'fr'));

export const porter = (p: Proche, jour: Jour): Proche => (p.prie.includes(jour) ? p : { ...p, prie: [...p.prie, jour] });

/** File des proches du jour (spec : échu, puis sans jour, puis prié il y a le plus longtemps ; le futur ne passe pas devant). */
export function fileDuJour(proches: Proche[], jour: Jour): Proche[] {
  const rang = (p: Proche) => (p.prochain?.jour ? (p.prochain.jour <= jour ? 0 : 3) : p.prochain ? 1 : 2);
  return aPorter(proches).sort((a, b) => rang(a) - rang(b) || (a.prochain?.jour ?? '').localeCompare(b.prochain?.jour ?? ''));
}

/** Le geste à faire maintenant pour ce proche (rien si le geste est prévu plus tard). */
export const gesteDu = (p: Proche, jour: Jour) => (p.prochain && (!p.prochain.jour || p.prochain.jour <= jour) ? p.prochain : undefined);

export const titreDu = (p: Proche, jour: Jour): string => {
  const g = gesteDu(p, jour);
  return (g ? gesteDe(g.genre).titre : 'Prie pour %').replace('%', p.nom);
};

export const pasCourant = (c: Chemin | undefined): Pas | undefined => c?.pas.find((x) => !x.fait);

export interface CaseSemaine { jour: Jour; lettre: string; etat: 'fait' | 'aujourdhui' | 'prevu' | 'vide'; icone: string }

/** La semaine de `jour` : ce qui est fait (coché), aujourd'hui, ce qui est prévu. */
export function semaine(jour: Jour, proches: Proche[], gestes: Geste[], dates: Date_[]): CaseSemaine[] {
  const lundi = lundiDe(jour);
  return ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((lettre, i) => {
    const j = ajouterJours(lundi, i);
    const fait = gestes.find((g) => g.jour === j);
    const prevu = proches.find((p) => p.prochain?.jour === j)?.prochain;
    const fete = dates.some((d) => prochaine(d, j) === j);
    const icone = prevu ? gesteDe(prevu.genre).icone : fete ? 'etoile' : 'goutte';
    if (fait && j <= jour) return { jour: j, lettre, etat: 'fait', icone: 'coche' };
    if (j === jour) return { jour: j, lettre, etat: 'aujourdhui', icone };
    if (proches.some((p) => p.prie.includes(j))) return { jour: j, lettre, etat: 'fait', icone: 'goutte' };
    return { jour: j, lettre, etat: j > jour && (prevu || fete) ? 'prevu' : 'vide', icone: j > jour ? icone : 'goutte' };
  });
}

const bissextile = (a: number) => (a % 4 === 0 && a % 100 !== 0) || a % 400 === 0;
const enAnnee = (jour: Jour, a: number): Jour => {
  const md = jour.slice(5);
  return `${a}-${md === '02-29' && !bissextile(a) ? '02-28' : md}`;
};

/** La prochaine fois (à partir de `apres`) qu'une date revient ; null si elle est passée et ne revient pas. */
export function prochaine(d: Date_, apres: Jour): Jour | null {
  if (!d.annuel) return d.jour >= apres ? d.jour : null;
  const a = Number(apres.slice(0, 4));
  const cette = enAnnee(d.jour, a);
  return cette >= apres ? cette : enAnnee(d.jour, a + 1);
}

export interface Echeance { date: Date_; jour: Jour; dans: number }
export const aVenir = (dates: Date_[], jour: Jour): Echeance[] =>
  dates.flatMap((d) => { const j = prochaine(d, jour); return j ? [{ date: d, jour: j, dans: ecartJours(jour, j) }] : []; }).sort((a, b) => a.jour.localeCompare(b.jour));

/** Position d'un jour sur la roue de l'année, de 0 (1er janvier) à 1. */
export const fractionAnnee = (jour: Jour): number => {
  const a = jour.slice(0, 4);
  return ecartJours(`${a}-01-01`, jour) / (bissextile(Number(a)) ? 366 : 365);
};

/** Dimanche de Pâques (calendrier grégorien). */
export function paques(a: number): Jour {
  const n = a % 19, c = Math.floor(a / 100), d = a % 100;
  const e = (19 * n + c - Math.floor(c / 4) - Math.floor((c - Math.floor((c + 8) / 25) + 1) / 3) + 15) % 30;
  const f = (32 + 2 * (c % 4) + 2 * Math.floor(d / 4) - e - (d % 4)) % 7;
  const g = Math.floor((n + 11 * e + 22 * f) / 451);
  const mois = Math.floor((e + f - 7 * g + 114) / 31);
  return `${a}-${String(mois).padStart(2, '0')}-${String(((e + f - 7 * g + 114) % 31) + 1).padStart(2, '0')}`;
}

export interface Mois_ { gestes: number; exauces: number }
export function annee(a: string, gestes: Geste[], exauces: Exauce[]): Mois_[] {
  return Array.from({ length: 12 }, (_, i) => {
    const m = `${a}-${String(i + 1).padStart(2, '0')}`;
    return { gestes: gestes.filter((g) => g.jour.startsWith(m)).length, exauces: exauces.filter((e) => e.jour.startsWith(m)).length };
  });
}
