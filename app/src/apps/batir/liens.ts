// Les trois liens et leurs onglets, et la prière commune (spec §36). Fonctions pures.
import type { Jour } from '@core/types.ts';
import { versUtc } from '@core/dates.ts';
import type { Genre } from './modele.ts';
import type { Sujet } from './liens-modele.ts';

export const GENRES: { id: Genre; nom: string; surtitre: string }[] = [
  { id: 'dirigeant', nom: 'Dirigeant', surtitre: 'Mon dirigeant' },
  { id: 'codisciple', nom: 'Codisciple', surtitre: 'Codisciple critique' },
  { id: 'compagne', nom: 'Future compagne', surtitre: 'Ma future compagne' }
];
export const genreDit = (g: Genre | undefined): string => GENRES.find((x) => x.id === g)?.nom ?? '';
/** « Mes parents et Moi » n'est pas un lien qu'on choisit pour une personne : c'est une entrée à part, unique. */
export const surtitreDe = (g: Genre): string => `Bâtir · ${g === 'parents' ? 'Mes parents' : GENRES.find((x) => x.id === g)!.surtitre}`;

/** Les quatre onglets d'un lien : [chemin, nom]. `cible` : le mois visé, pour nommer le dernier. */
export function ongletsDuLien(g: Genre, cible = ''): [string, string][] {
  if (g === 'dirigeant') return [['', 'Aujourd’hui'], ['consignes', 'Consignes'], ['rencontres', 'Rencontres'], ['honorer', 'Honorer']];
  if (g === 'codisciple') return [['', 'Aujourd’hui'], ['defis', 'Défis'], ['franchise', 'Franchise'], ['priere', 'Prière']];
  if (g === 'parents') return [['', 'Aujourd’hui'], ['priere', 'Prière'], ['honorer', 'Honorer'], ['souvenirs', 'Souvenirs']];
  return [['', 'Aujourd’hui'], ['preparer', 'Me préparer'], ['questions', 'Questions'], ['etapes', cible || 'Les étapes']];
}

export interface Sujette { texte: string; prie: boolean }
/**
 * Le sujet du jour : les miens à tour de rôle (les propositions tant que je n'en ai pas) ;
 * `saut` : « Un autre sujet », qui parcourt ensuite les miens puis les propositions.
 */
export function sujetDuJour(jour: Jour, saut: number, miens: Sujet[], propositions: readonly string[]): string {
  const ouverts = miens.filter((s) => s.pour === 'eux' && !s.exauce).map((s) => s.texte);
  const tous = [...new Set([...ouverts, ...propositions])];
  const rang = Math.round(versUtc(jour) / 86_400_000) % (ouverts.length || tous.length);
  return tous[(rang + saut) % tous.length];
}
