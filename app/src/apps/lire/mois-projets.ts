// La complétude d'un projet de lecture sur un mois, en fonctions pures (spec §23).
import { dernierDuMois, ecartJours, joursDuMois, premierDuMois } from '@core/dates.ts';
import type { Jour, Mois } from '@core/types.ts';
import type { Seance } from './logique.ts';
import { quantiteLue } from './avancement.ts';
import { creneaux, objectifDe, type ProjetLecture, type UniteObjectif } from './memoire.ts';

export interface LivreAuMois { id: string; depart: number; total: number | null; fini: boolean; /** null : fini avant le suivi. */ finiLe: Jour | null }

/** La page atteinte à la fin d'un jour. */
export const pageAu = (livre: { id: string; depart: number }, seances: Seance[], jour: Jour): number =>
  seances.reduce((t, s) => (s.jour <= jour ? t + (s.livres[livre.id] ?? 0) : t), livre.depart || 0);

export interface CompletionProjet {
  /** null : aucun livre attendu ce mois. */
  pct: number | null;
  finis: number; sur: number;
  /** La page atteinte, quand un seul livre est attendu et pas fini. */
  page: { page: number; total: number } | null;
  /** Quand rien n'est attendu : le jour où le prochain livre doit être fini. */
  prochain: Jour | null;
  /** Objectif en pages ou en minutes : ce qui a été lu dans le mois, sur la part de ce mois. */
  quantite?: { fait: number; cible: number; unite: UniteObjectif };
}

/** Les livres attendus à la fin du mois (et ceux finis en avance) ; null si le projet n'est pas de ce mois. */
export function completionProjet(p: ProjetLecture, livreDe: (ref: string) => LivreAuMois | undefined, seances: Seance[], mois: Mois, auj: Jour): CompletionProjet | null {
  const debut = premierDuMois(mois), fin = dernierDuMois(mois);
  if (p.debut > fin) return null;
  const { nombre, unite, periode, tous } = objectifDe(p);
  if (unite !== 'livres') {
    const de = p.debut > debut ? p.debut : debut;
    const jours = ecartJours(de, fin) + 1;
    // La part d'une période que couvrent ces jours (un mois entier vaut 1 mois).
    const periodes = jours / { jour: 1, semaine: 7, mois: joursDuMois(mois), an: 365 }[periode] / tous;
    const cible = Math.max(1, Math.round(nombre * periodes));
    const fait = quantiteLue(p, seances, de, fin);
    return { pct: Math.min(100, Math.floor((fait / cible) * 100)), finis: 0, sur: 0, page: null, prochain: null, quantite: { fait, cible, unite } };
  }
  const parts: { part: number; page: CompletionProjet['page'] }[] = [];
  let prochain: Jour | null = null;
  for (const c of creneaux(p, () => false, auj)) {
    const livre = c.ref ? livreDe(c.ref) : undefined;
    if (livre?.fini && (!livre.finiLe || livre.finiLe < debut)) continue;
    const finiCeMois = !!livre?.fini && livre.finiLe! <= fin;
    if (c.fin > fin && !finiCeMois) { prochain ??= c.fin; continue; }
    const page = livre?.total && !finiCeMois ? { page: Math.min(livre.total, pageAu(livre, seances, fin)), total: livre.total } : null;
    parts.push({ part: finiCeMois ? 1 : page ? page.page / page.total : 0, page });
  }
  if (!parts.length) return prochain ? { pct: null, finis: 0, sur: 0, page: null, prochain } : null;
  const moyenne = parts.reduce((t, x) => t + x.part, 0) / parts.length;
  return {
    // Arrondi vers le bas : « 100 % » veut dire atteint.
    pct: Math.floor(moyenne * 100 + 1e-9),
    finis: parts.filter((x) => x.part === 1).length, sur: parts.length,
    page: parts.length === 1 ? parts[0].page : null, prochain: null
  };
}
