// Les dates en mots et les messages à envoyer soi-même (spec §43). Rien ne part tout seul.
import { JOURS_LONGS, ecartJours, jourSemaine } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { GENRES, type Moment, type Rencontre } from './modele.ts';

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const quantieme = (j: Jour) => (Number(j.slice(8)) === 1 ? '1er' : String(Number(j.slice(8))));

/** « vendredi 1er janvier ». */
export const jourMots = (j: Jour): string => `${JOURS_LONGS[jourSemaine(j)]} ${quantieme(j)} ${MOIS[Number(j.slice(5, 7)) - 1]}`;
export const jourTitre = (j: Jour): string => majuscule(jourMots(j));
const COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
/** « 1er janv. » */
export const jourCourt = (j: Jour): string => `${quantieme(j)} ${COURTS[Number(j.slice(5, 7)) - 1]}`;

/** « 19:00 » → « 19 h », « 18:30 » → « 18 h 30 ». */
export function heureMots(h: string): string {
  const m = h.match(/^(\d{1,2}):(\d{2})/);
  return m ? `${Number(m[1])} h${m[2] === '00' ? '' : ` ${m[2]}`}` : '';
}

export function delai(jour: Jour, auj: Jour): string {
  const n = ecartJours(auj, jour);
  if (n === 0) return 'aujourd’hui';
  if (n === 1) return 'demain';
  if (n === -1) return 'hier';
  return n > 0 ? `dans ${n} jours` : `il y a ${-n} jours`;
}

const quand = (r: Pick<Rencontre, 'jour' | 'heure' | 'lieu'>) =>
  [jourMots(r.jour), r.heure ? `à ${heureMots(r.heure)}` : ''].filter(Boolean).join(' ') + (r.lieu ? ` (${r.lieu})` : '');

const nomMoment = (m: Moment) => m.titre.trim() || GENRES[m.genre];

export function messageInvitation(r: Rencontre, nom: string): string {
  const suite = r.programme.map((m) => (m.genre === 'parole' && m.passage ? `${nomMoment(m)} (${m.passage})` : nomMoment(m))).join(', ');
  return [
    `Salut ! ${nom ? `« ${nom} »` : 'Notre assemblée de maison'} se réunit ${quand(r)}.`,
    suite ? `Au programme : ${suite}.` : '',
    'Viens comme tu es, on t’attend !'
  ].filter(Boolean).join('\n');
}

/** Qui fait quoi, pour l'équipe. */
export const messageProgramme = (r: Rencontre): string =>
  [`Programme du ${quand(r)} :`, ...r.programme.map((m) => `• ${nomMoment(m)}${m.passage ? ` (${m.passage})` : ''}${m.qui ? ` : ${m.qui}` : ''}`)].join('\n');

export const messageRappel = (prenom: string, r: Rencontre | null): string =>
  `Salut ${prenom} ! Tu nous as manqué à l’assemblée. Comment vas-tu ?${r ? ` On se retrouve ${quand(r)}.` : ''}`;

export const lienWhatsApp = (texte: string): string => `https://wa.me/?text=${encodeURIComponent(texte)}`;
