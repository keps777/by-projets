// Les passages cités : références, nettoyage du texte Darby livré avec l'app, et textes embarqués (lisibles dès la première
// ouverture, même hors ligne). Rien n'est saisi à la main : textes.json est produit depuis app/public/bible/darby.
import { LIVRES } from '@core/bible.ts';
import textes from './textes.json';

export interface Reference { livre: number; chapitre: number; debut: number; fin: number }

export function lireReference(ref: string): Reference | null {
  const m = /^(.+) (\d+):(\d+)(?:-(\d+))?$/.exec(ref);
  if (!m) return null;
  const livre = LIVRES.findIndex((l) => l.nom === m[1]);
  return livre < 0 ? null : { livre, chapitre: Number(m[2]), debut: Number(m[3]), fin: Number(m[4] ?? m[3]) };
}

/** Retire les marques de l'édition (✶, * de paragraphe, tiret d'incise en tête) et les espaces parasites. */
export const nettoyerVerset = (t: string): string =>
  t.replace(/✶/g, '').replace(/’ /g, '’').replace(/^\s*[*–]\s*/, '').replace(/\s+/g, ' ').trim();

/** Le texte d'un passage, tiré des chapitres d'un livre. */
export function passage(chapitres: string[][], r: Reference): string | null {
  const versets = chapitres[r.chapitre - 1]?.slice(r.debut - 1, r.fin);
  return versets?.length === r.fin - r.debut + 1 ? versets.map(nettoyerVerset).join(' ') : null;
}

export const texteDe = (ref: string): string => (textes as Record<string, string>)[ref] ?? '';

/** « Psaumes 100:5 » s'affiche « Psaume 100:5 ». */
export const refAffichee = (ref: string): string => ref.replace(/^Psaumes /, 'Psaume ');
