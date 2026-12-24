// L'ordre des promesses et des moments de « Bâtir » (spec §36), et les textes qu'on en tire.
import type { Jour } from '@core/types.ts';
import { ecartJours } from '@core/dates.ts';
import { jourCourt, jourEnMots, semaineEnMots } from './logique.ts';
import type { Moment, Promesse } from './modele.ts';

export const aTenir = (l: Promesse[]): Promesse[] =>
  l.filter((p) => !p.tenue).sort((a, b) => (a.jour ?? '9999').localeCompare(b.jour ?? '9999') || a.cree.localeCompare(b.cree));
export const tenues = (l: Promesse[]): Promesse[] => l.filter((p) => p.tenue).sort((a, b) => b.tenue!.localeCompare(a.tenue!));
/** Ce qu'on écrit sur la brique qui attend : le jour si la date est proche, sinon le début de la promesse. */
export function motDeBrique(p: Promesse, auj: Jour): string {
  const e = p.jour ? ecartJours(auj, p.jour) : -1;
  if (e < 0 || e > 6) return couper(p.texte, 13);
  const j = e === 0 ? 'aujourd’hui' : e === 1 ? 'demain' : semaineEnMots(p.jour!);
  return j[0].toUpperCase() + j.slice(1);
}
export const couper = (t: string, max: number): string => (t.length <= max ? t : `${t.slice(0, max - 1).trimEnd()}…`);

/** Le brouillon du message « Prévenir » : je le relis et le corrige avant de le partager. */
export function messageDe(p: Promesse, auj: Jour): string {
  const quand = !p.jour ? '' : p.jour === auj ? ' pour aujourd’hui' : p.jour > auj ? ` pour ${semaineEnMots(p.jour)} ${jourEnMots(p.jour, auj)}` : '';
  return `Je pense à ce que je t’ai promis${quand} : « ${p.texte} ».`;
}

export type EtatMoment = 'vecu' | 'prochain' | 'ensuite';
export interface Pas { moment: Moment; rang: number; etat: EtatMoment; aConfirmer: boolean }
/** Les moments dans l'ordre du temps : vécus, puis à venir (sans date à la fin). */
export function chemin(l: Moment[], auj: Jour): Pas[] {
  const cle = (m: Moment) => (m.vecu ? `0${m.jour ?? m.cree}` : `1${m.jour ?? '9999'}`) + m.cree;
  const tries = [...l].sort((a, b) => cle(a).localeCompare(cle(b)));
  const premier = tries.findIndex((m) => !m.vecu);
  return tries.map((moment, i) => ({
    moment, rang: i + 1,
    etat: moment.vecu ? 'vecu' : i === premier ? 'prochain' : 'ensuite',
    aConfirmer: !moment.vecu && !!moment.jour && moment.jour < auj
  }));
}
export const dernierVecu = (pas: Pas[]): Moment | null => pas.filter((p) => p.etat === 'vecu').at(-1)?.moment ?? null;
/** Sans « tout voir » : les trois derniers vécus et ce qui vient. */
export function pasMontres(pas: Pas[], tout: boolean): Pas[] {
  if (tout) return pas;
  const vecus = pas.filter((p) => p.etat === 'vecu').length;
  return pas.slice(Math.max(0, vecus - 3));
}
export function sousTitre(p: Pas, auj: Jour): string {
  const m = p.moment;
  const quand = m.jour ? jourCourt(m.jour, auj) : m.vecu ? '' : 'Un jour';
  return [quand, p.aConfirmer ? 'à confirmer' : m.detail].filter(Boolean).join(' · ');
}
