// Le chrono d'une retraite, en fonctions pures (spec §39.3) : quel bloc, combien de temps, pause et passage.
import type { Bloc, Cours, Genre, Retraite } from './modele.ts';

export const commencer = (blocs: Bloc[], maintenant: number, avant: Cours['avant']): Cours => ({ bloc: blocs[0].id, depuis: maintenant, passe: {}, avant });

export const indexDe = (c: Cours, blocs: Bloc[]): number => Math.max(0, blocs.findIndex((b) => b.id === c.bloc));
export const blocDe = (c: Cours, blocs: Bloc[]): Bloc => blocs[indexDe(c, blocs)];

/** Millisecondes passées dans un bloc. */
export const ecoule = (c: Cours, id: string, maintenant: number): number =>
  (c.passe[id] ?? 0) + (id === c.bloc && c.depuis !== null ? Math.max(0, maintenant - c.depuis) : 0);

/** Secondes restantes du bloc en cours ; négatif quand le temps est dépassé. */
export function reste(c: Cours, blocs: Bloc[], maintenant: number): number {
  const b = blocDe(c, blocs);
  return b.minutes * 60 - Math.floor(ecoule(c, b.id, maintenant) / 1000);
}

export function pauser(c: Cours, maintenant: number): Cours {
  return c.depuis === null ? c : { ...c, passe: { ...c.passe, [c.bloc]: ecoule(c, c.bloc, maintenant) }, depuis: null };
}
export const reprendre = (c: Cours, maintenant: number): Cours => (c.depuis === null ? { ...c, depuis: maintenant } : c);

/** Passe à un autre bloc : le temps du bloc quitté est gardé, le chrono repart. */
export function aller(c: Cours, id: string, maintenant: number): Cours {
  return id === c.bloc ? c : { ...pauser(c, maintenant), bloc: id, depuis: maintenant };
}

/** Secondes passées dans les blocs d'une sorte (tous si aucune) ; `plafonne` : au plus la durée prévue de chaque bloc. */
export function secondes(r: Pick<Retraite, 'blocs' | 'cours'>, maintenant: number, genre?: Genre, plafonne = false): number {
  const c = r.cours;
  if (!c) return 0;
  const ms = r.blocs.filter((b) => !genre || b.genre === genre)
    .reduce((s, b) => s + (plafonne ? Math.min(ecoule(c, b.id, maintenant), b.minutes * 60_000) : ecoule(c, b.id, maintenant)), 0);
  return Math.round(ms / 1000);
}
