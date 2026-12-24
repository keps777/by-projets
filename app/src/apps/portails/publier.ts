// Publier : la semaine cochée et l'idée à sortir (spec §37).
import { ajouterJours, lundiDe } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';

export interface Idee { id: string; texte: string; prevu: Jour | null; publiee: Jour | null }
export type Porte = 'publier' | 'repondre' | 'regarder';
export const INITIALES = ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as const;

export interface JourSemaine { jour: Jour; initiale: string; publie: boolean; ici: boolean; aVenir: boolean }
export function semaine(jour: Jour, publications: ReadonlySet<Jour>): JourSemaine[] {
  const lundi = lundiDe(jour);
  return INITIALES.map((initiale, i) => {
    const j = ajouterJours(lundi, i);
    return { jour: j, initiale, publie: publications.has(j), ici: j === jour, aVenir: j > jour };
  });
}

export const aPublier = (idees: Idee[]): Idee[] => idees.filter((i) => !i.publiee);

/** L'idée choisie, sinon celle prévue aujourd'hui, sinon celle en retard la plus ancienne, sinon la plus ancienne sans date, sinon la prochaine prévue. */
export function ideeDuJour(idees: Idee[], jour: Jour, choisie: string | null = null): Idee | null {
  const restent = aPublier(idees);
  const parDate = restent.filter((i) => i.prevu).sort((a, b) => a.prevu!.localeCompare(b.prevu!));
  return restent.find((i) => i.id === choisie) ?? parDate.find((i) => i.prevu === jour) ?? parDate.find((i) => i.prevu! < jour)
    ?? restent.find((i) => !i.prevu) ?? parDate[0] ?? null;
}
