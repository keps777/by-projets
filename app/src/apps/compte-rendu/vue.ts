// Ce que les écrans affichent, calculé à part (spec §24). Fonctions pures : aucun calcul de rapport ici.
import { ajouterJours, ecartJours, moisDe } from '@core/dates.ts';
import { formaterMesure, type Langue, type MesureRapport } from '@core/rapport.ts';
import type { Jour } from '@core/types.ts';
import { libelleJourCourt, nomMois } from '../../screens/rapports/periodes.ts';
import { serie } from './logique.ts';

const nombre = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');

/** La valeur écrite dans un rond : « 1h15 », « 4/7 », « oui ». Le « attendu » complet se lit dans la saisie et le message. */
export function valeurCourte(mesures: MesureRapport[], langue: Langue = 'fr'): string {
  const m = mesures.find((x) => x.type !== 'reference');
  if (!m) return mesures.some((x) => x.texte?.trim()) ? '✓' : '—';
  if (m.type !== 'oui_non' && m.type !== 'choix' && m.fait == null) return '—';
  if (m.type === 'fois' || m.type === 'nombre') return `${nombre(m.fait ?? 0)}${m.attendu != null ? '/' + nombre(m.attendu) : ''}`;
  return formaterMesure({ ...m, attendu: null }, langue);
}

/** La lettre du destinataire : initiale du préréglage, sinon le nombre de points. */
export const initiale = (nomPreset: string | undefined, n: number): string => (nomPreset?.trim() ? [...nomPreset.trim()][0].toUpperCase() : String(n));

export type EtatEnvoi = 'envoye' | 'manque' | 'avant';
export interface JourEnvoi { jour: Jour; etat: EtatEnvoi }

/** Les `n` jours qui finissent à `fin`, chacun parti, pas parti, ou d'avant le début. */
export function bandeEnvois(envoyes: ReadonlySet<Jour>, fin: Jour, premier: Jour, n = 14): JourEnvoi[] {
  return Array.from({ length: n }, (_, i) => {
    const jour = ajouterJours(fin, i - n + 1);
    return { jour, etat: envoyes.has(jour) ? 'envoye' : jour < premier ? 'avant' : 'manque' };
  });
}

/** Soirs d'affilée dont le compte-rendu est parti ; aujourd'hui pas encore envoyé ne casse pas la série. */
export const serieEnvois = (envoyes: ReadonlySet<Jour>, auj: Jour, premier: Jour): number => serie((j) => envoyes.has(j), auj, premier, true, 20000);

/** La plus longue suite de jours envoyés. */
export function recordEnvois(envoyes: ReadonlySet<Jour>): number {
  let record = 0, n = 0, prec: Jour | null = null;
  for (const j of [...envoyes].sort()) {
    n = prec && ecartJours(prec, j) === 1 ? n + 1 : 1;
    record = Math.max(record, n);
    prec = j;
  }
  return record;
}

/** « Semaine du 14 au 20 décembre » (« du 28 sept. au 4 oct. » à cheval sur deux mois). */
export function titreSemaine(lundi: Jour): string {
  const fin = ajouterJours(lundi, 6);
  const jourDu = (j: Jour) => (j.slice(8) === '01' ? '1er' : String(Number(j.slice(8))));
  if (moisDe(lundi) === moisDe(fin)) return `Semaine du ${jourDu(lundi)} au ${jourDu(fin)} ${nomMois(moisDe(fin))}`;
  return `Semaine du ${libelleJourCourt(lundi)} au ${libelleJourCourt(fin)}`;
}

export interface Morceau { t: string; gras: boolean; italique: boolean }

const MARQUE = /\*(\S(?:[^*]*?\S)?)\*|(?<![\p{L}\p{N}])_(\S(?:.*?\S)?)_(?![\p{L}\p{N}])/u;

function morceaux(t: string, gras: boolean, italique: boolean): Morceau[] {
  const m = MARQUE.exec(t);
  if (!m) return t ? [{ t, gras, italique }] : [];
  const g = m[1] != null;
  return [
    ...morceaux(t.slice(0, m.index), gras, italique),
    ...morceaux(g ? m[1] : m[2], gras || g, italique || !g),
    ...morceaux(t.slice(m.index + m[0].length), gras, italique)
  ];
}

/** Le texte tel que WhatsApp l'affiche : *gras*, _italique_, « * » en tête de ligne devient une puce. */
export const commeSurWhatsApp = (texte: string): Morceau[][] => texte.split('\n').map((l) => morceaux(l.replace(/^\* /, '• '), false, false));

/** Au-delà de huit points (ou avec des codes longs), la ronde devient une grille pour que les codes restent lisibles. */
export const enGrille = (codes: string[]): boolean => codes.length > 8 || (codes.length > 6 && codes.some((c) => c.length > 9)) || codes.some((c) => c.length > 12);

export interface Place { x: number; y: number; taille: number; angle: number }
export const RONDE = { largeur: 392, hauteur: 414, cx: 196, cy: 207, rayon: 150 };

/** Places des ronds autour du sceau (repère 392 × 414), le premier en haut. */
export function placesRonde(n: number): Place[] {
  const taille = n <= 6 ? 96 : 84;
  return Array.from({ length: n }, (_, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / Math.max(n, 1);
    return { x: RONDE.cx + RONDE.rayon * Math.cos(angle), y: RONDE.cy + RONDE.rayon * Math.sin(angle), taille, angle };
  });
}
