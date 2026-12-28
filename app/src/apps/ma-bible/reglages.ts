// Les préférences de cet appareil et la place où l'on s'est arrêté (spec §38).
import { LIVRES } from '@core/bible.ts';
import { positionRetenue } from '../../data/actions/bible.ts';
import { PREFIXES, ecrireFiche, lireFiche } from '../commun/donnees.ts';
import type { Choix } from './noyau/vue-chapitre.ts';
import { depuisDarby } from './noyau/numerotation.ts';

export interface Reglages { version: Choix; taille: number; couleur: string; surligneur: boolean }
export const TAILLES = [18, 20, 22, 24, 26, 29, 32];
const CLE = 'luther-life:ma-bible', CLE_PLACE = 'luther-life:ma-bible:place', PLACE = `${PREFIXES.mabible}place`;
const DEFAUT: Reglages = { version: 'lsg', taille: 22, couleur: 'jaune', surligneur: false };

const stock = <T>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') as T; } catch { return null; } };
const poser = (k: string, v: unknown): void => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage indisponible */ } };

export function lireReglages(): Reglages {
  const r = { ...DEFAUT, ...(stock<Partial<Reglages>>(CLE) ?? {}) };
  if (!['lsg', 'darby', 'deux'].includes(r.version)) r.version = DEFAUT.version;
  if (!TAILLES.includes(r.taille)) r.taille = DEFAUT.taille;
  return r;
}
export const ecrireReglages = (r: Reglages): void => poser(CLE, r);

export interface Place { l: number; c: number; /** Repère de la ligne en haut de l'écran. */ cle: string; t: number }
const juste = (p: Partial<Place> | null): p is Place => !!p && Number.isInteger(p.l) && p.l! >= 0 && p.l! < 66 && Number.isInteger(p.c) && p.c! >= 1 && p.c! <= LIVRES[p.l!].chapitres;

/** Là où l'on s'est arrêté (ici, ou sur un autre appareil) ; sinon la place de /bible ; sinon Genèse 1. */
export function placeRetenue(): Place {
  const ici = stock<Place>(CLE_PLACE), ailleurs = lireFiche<Place>(PLACE);
  const connues = [ici, ailleurs].filter(juste).sort((a, b) => (b.t ?? 0) - (a.t ?? 0));
  if (connues.length) return { ...connues[0], cle: ici && ici.l === connues[0].l && ici.c === connues[0].c ? ici.cle ?? '' : '' };
  if (stock(`luther-life:bible`)) {
    const p = positionRetenue();
    const [c] = depuisDarby('lsg', p.l, p.c, 1);
    return { l: p.l, c: p.v === 'lsg' || p.v === 'kjv' ? Math.min(p.c, LIVRES[p.l].chapitres) : c, cle: '', t: 0 };
  }
  return { l: 0, c: 1, cle: '', t: 0 };
}

export function retenirPlace(l: number, c: number, cle = ''): void {
  const avant = stock<Place>(CLE_PLACE);
  const t = Date.now();
  poser(CLE_PLACE, { l, c, cle, t });
  if (!avant || avant.l !== l || avant.c !== c) {
    const fiche = lireFiche<Place>(PLACE);
    if (!fiche || fiche.l !== l || fiche.c !== c) ecrireFiche(PLACE, { l, c, cle: '', t });
  }
}

export const adresse = (l: number, c: number, v?: string): string => `/ma-bible/lire?l=${l + 1}&c=${c}${v ? `&v=${v}` : ''}`;
