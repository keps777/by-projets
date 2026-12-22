// « Jean 15:5 », « Matthieu 6 », « Mt 6.5-13 » → livre, chapitre, versets (spec §32). Le texte vient des Bibles intégrées.
import { LIVRES, trouverLivre } from '@core/bible.ts';

export interface Passage { livre: number; chapitre: number; de: number | null; a: number | null }

export function lirePassage(saisie: string): Passage | null {
  const m = saisie.trim().match(/^(.+?)\s*(\d+)(?:\s*[:.,]\s*(\d+)(?:\s*[-–à]\s*(\d+))?)?$/);
  if (!m) return null;
  const l = trouverLivre(m[1]);
  const chapitre = Number(m[2]);
  if (!l || chapitre < 1 || chapitre > l.chapitres) return null;
  const de = m[3] ? Number(m[3]) : null;
  return { livre: LIVRES.indexOf(l), chapitre, de, a: de === null ? null : m[4] ? Math.max(de, Number(m[4])) : de };
}

/** Les versets demandés d'un livre chargé (liste de chapitres, chacun une liste de versets). */
export function versetsDe(chapitres: string[][], p: Passage): { n: number; texte: string }[] {
  const tous = (chapitres[p.chapitre - 1] ?? []).map((texte, i) => ({ n: i + 1, texte }));
  return p.de === null ? tous : tous.filter((v) => v.n >= p.de! && v.n <= p.a!);
}
