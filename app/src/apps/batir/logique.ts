// Calculs de « Bâtir » (spec §36), sans écriture : le prénom, les pierres, les dates, les promesses, les moments.
import type { Jour, Mois } from '@core/types.ts';
import { ecartJours, joursDuMois, moisDe, premierDuMois, ajouterJours, versUtc } from '@core/dates.ts';
import type { Date_, Geste, Moment, Pierre, Promesse, Reponse } from './modele.ts';
import { QUESTIONS } from './questions.ts';
import { SUGGESTIONS } from './suggestions.ts';

export const INCONNU = 'X';
export const nomDe = (prenom: string): string => prenom.trim() || INCONNU;
/** Le nom d'une relation, tel qu'il l'écrit : « Luc et Moi ». */
export const titreDe = (prenom: string): string => `${nomDe(prenom)} et Moi`;
/** Des noms collés, un par ligne : sans « et Moi », sans vides ni doublons (ni ceux déjà là). */
export function nomsDe(saisie: string, deja: string[] = []): string[] {
  const vus = new Set(deja.map((n) => n.trim().toLocaleLowerCase('fr')));
  return saisie.split('\n').flatMap((ligne) => {
    const nom = ligne.replace(/\s+et\s+moi\s*$/i, '').trim().slice(0, 30);
    const cle = nom.toLocaleLowerCase('fr');
    if (!nom || vus.has(cle)) return [];
    vus.add(cle);
    return [nom];
  });
}
const elide = (nom: string): boolean => /^[aeiouàâäéèêëîïôöùûüh]|^yv/i.test(nom);
/** Le nom au milieu d'une phrase : « Le Fr Théodore » → « le Fr Théodore ». */
export const dans = (nom: string): string => nom.replace(/^(Le|La) /, (article) => article.toLowerCase());
export const a = (nom: string): string => (/^le /i.test(nom) ? `au ${nom.slice(3)}` : `à ${dans(nom)}`);
export const que = (nom: string): string => (elide(nom) ? `qu’${nom}` : `que ${dans(nom)}`);
export const de = (nom: string): string => (/^le /i.test(nom) ? `du ${nom.slice(3)}` : elide(nom) ? `d’${nom}` : `de ${dans(nom)}`);

/** Le geste proposé ce jour-là ; `saut` : combien de fois on a demandé une autre idée. */
export function suggestion(jour: Jour, saut: number, nom: string): string {
  const rang = Math.round(versUtc(jour) / 86_400_000) + saut;
  return SUGGESTIONS[rang % SUGGESTIONS.length].replaceAll('à {p}', a(nom)).replaceAll('{que}', que(nom)).replaceAll('{p}', dans(nom));
}

export const PIERRES_DU_PONT = 13;
/** Ordre de pose d'une pierre du pont (0 = la première) : en alternance depuis les deux rives, la clef en dernier. */
export const rangDeArche = (i: number, total = PIERRES_DU_PONT): number => Math.min(2 * i, 2 * (total - 1 - i) + 1);

/** `autres` : les gestes propres à un lien (une prière, une consigne faite, un défi relevé). */
export function pierres(d: { gestes: Geste[]; promesses: Promesse[]; reponses: Reponse[]; moments: Moment[]; autres?: Pierre[] }): Pierre[] {
  const tout: Pierre[] = [
    ...d.gestes.map((g): Pierre => ({ genre: 'geste', id: g.id, jour: g.jour, texte: g.texte })),
    ...d.promesses.flatMap((p): Pierre[] => (p.tenue ? [{ genre: 'promesse', id: p.id, jour: p.tenue, texte: p.texte }] : [])),
    ...d.reponses.flatMap((r) => r.posee.map((jour): Pierre => ({ genre: 'question', id: `${r.n}-${jour}`, jour, n: r.n, texte: QUESTIONS[r.n - 1]?.texte ?? '' }))),
    ...d.moments.flatMap((m): Pierre[] => (m.vecu ? [{ genre: 'moment', id: m.id, jour: m.jour ?? m.cree, texte: m.titre }] : [])),
    ...(d.autres ?? [])
  ];
  return tout.sort((a, b) => b.jour.localeCompare(a.jour));
}
export const pierresDuMois = (toutes: Pierre[], mois: Mois): Pierre[] => toutes.filter((p) => moisDe(p.jour) === mois);
export const moisAvant = (mois: Mois): Mois => moisDe(ajouterJours(premierDuMois(mois), -1));

const dansAnnee = (jour: Jour, annee: number): Jour => {
  const mm = jour.slice(5, 7);
  const dernier = joursDuMois(`${annee}-${mm}`);
  return `${annee}-${mm}-${String(Math.min(dernier, Number(jour.slice(8)))).padStart(2, '0')}`;
};
/** Prochaine échéance d'une date ; null si elle est passée et ne revient pas. */
export function prochaine(d: Date_, auj: Jour): Jour | null {
  if (!d.annuel || d.jour >= auj) return d.jour >= auj ? d.jour : null;
  const annee = Number(auj.slice(0, 4));
  const cette = dansAnnee(d.jour, annee);
  return cette >= auj ? cette : dansAnnee(d.jour, annee + 1);
}
export interface Echeance { date: Date_; le: Jour; passee: boolean }
export function echeances(dates: Date_[], auj: Jour): Echeance[] {
  return dates
    .map((date) => { const p = prochaine(date, auj); return { date, le: p ?? date.jour, passee: p === null }; })
    .sort((a, b) => Number(a.passee) - Number(b.passee) || (a.passee ? b.le.localeCompare(a.le) : a.le.localeCompare(b.le)));
}

const MOIS_BADGE = ['JANV', 'FÉVR', 'MARS', 'AVR', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEPT', 'OCT', 'NOV', 'DÉC'];
const SEMAINE = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const MOIS_LONGS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const semaineDe = (j: Jour): string => SEMAINE[(new Date(versUtc(j)).getUTCDay() + 6) % 7];
export const nomMois = (mois: Mois): string => MOIS_LONGS[Number(mois.slice(5, 7)) - 1];
/** Haut et bas d'un jour de calendrier : le jour de semaine s'il est proche, sinon le mois. */
export function badge(j: Jour, auj: Jour): { haut: string; bas: number } {
  const e = ecartJours(auj, j);
  return { haut: e >= 0 && e < 7 ? semaineDe(j).slice(0, 3).toUpperCase() : MOIS_BADGE[Number(j.slice(5, 7)) - 1], bas: Number(j.slice(8)) };
}
export function dansCombien(j: Jour, auj: Jour): string {
  const e = ecartJours(auj, j);
  if (e === 0) return 'Aujourd’hui';
  if (e === 1) return 'Demain';
  return e > 1 && e <= 60 ? `${e} jours` : '';
}
export function jourEnMots(j: Jour, auj: Jour): string {
  const base = `${Number(j.slice(8))} ${MOIS_LONGS[Number(j.slice(5, 7)) - 1]}`;
  return j.slice(0, 4) === auj.slice(0, 4) ? base : `${base} ${j.slice(0, 4)}`;
}
export const semaineEnMots = semaineDe;
const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
export function jourCourt(j: Jour, auj: Jour): string {
  const base = `${Number(j.slice(8))} ${MOIS_COURTS[Number(j.slice(5, 7)) - 1]}`;
  return j.slice(0, 4) === auj.slice(0, 4) ? base : `${base} ${j.slice(0, 4)}`;
}
export const pluriel = (n: number, mot: string): string => `${n} ${mot}${n > 1 ? 's' : ''}`;
