// « Mes apps » (spec §49) : assembler les thèmes et leurs liens, les ordonner, les déplacer. Fonctions pures.
import { adresseOuvrable } from './adresses.ts';

export interface Theme { id: string; nom: string; masque?: boolean; supprime?: boolean }
export interface Lien { id: string; theme: string; nom: string; url: string; masque?: boolean; supprime?: boolean }
export interface Ordres { themes: string[]; liens: Record<string, string[]> }
export interface Groupe { theme: Theme; liens: Lien[] }

/** Les fiches remplacent ce qui est d'origine (même identifiant) ; les ajouts suivent. Les supprimés disparaissent. */
export function fusion<T extends { id: string; supprime?: boolean }>(origine: T[], fiches: T[]): T[] {
  const par = new Map(fiches.map((f) => [f.id, f]));
  const connus = new Set(origine.map((o) => o.id));
  return [...origine.map((o) => par.get(o.id) ?? o), ...fiches.filter((f) => !connus.has(f.id))].filter((x) => !x.supprime);
}

/** Range selon `ordre` ; ce qui n'y figure pas (nouveau, arrivé d'un autre thème) suit, sans changer d'ordre. */
export function ordonner<T extends { id: string }>(liste: T[], ordre: string[] = []): T[] {
  const rang = (x: T) => { const i = ordre.indexOf(x.id); return i < 0 ? ordre.length : i; };
  return [...liste].sort((a, b) => rang(a) - rang(b));
}

/** Échange `id` avec son voisin ; rend la même liste si on est déjà au bout. */
export function deplacer(ids: string[], id: string, sens: -1 | 1): string[] {
  const i = ids.indexOf(id), j = i + sens;
  if (i < 0 || j < 0 || j >= ids.length) return ids;
  const l = [...ids];
  [l[i], l[j]] = [l[j], l[i]];
  return l;
}

export function assembler(themes: Theme[], liens: Lien[], ordres: Ordres): Groupe[] {
  const sains = liens.filter((l) => !!l.nom && adresseOuvrable(l.url) !== null);
  return ordonner(themes, ordres.themes).map((theme) => ({ theme, liens: ordonner(sains.filter((l) => l.theme === theme.id), ordres.liens[theme.id]) }));
}

/** Ce qu'on voit hors du mode « Modifier » : ni les masqués, ni les thèmes sans rien à toucher. */
export const visibles = (groupes: Groupe[]): Groupe[] =>
  groupes.filter((g) => !g.theme.masque).map((g) => ({ theme: g.theme, liens: g.liens.filter((l) => !l.masque) })).filter((g) => g.liens.length);

/** Pour comparer sans tenir compte des accents ni des majuscules. */
export const sansAccents = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

/** La barre de recherche : chaque mot tapé doit être dans le nom de l'application ou de son thème. */
export function chercher(groupes: Groupe[], texte: string): Groupe[] {
  const mots = sansAccents(texte).split(/\s+/).filter(Boolean);
  if (!mots.length) return groupes;
  return groupes
    .map((g) => ({ theme: g.theme, liens: g.liens.filter((l) => mots.every((m) => sansAccents(`${l.nom} ${g.theme.nom}`).includes(m))) }))
    .filter((g) => g.liens.length);
}

const PETITS = new Set(['à', 'de', 'des', 'du', 'la', 'le', 'les', 'et', 'mes', 'ma', 'mon']);
/** Deux lettres au plus, à la place d'un logo : « Appareil photo » → « AP », « Claude » → « Cl ». */
export function initiales(nom: string): string {
  const mots = nom.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const forts = mots.filter((m) => !PETITS.has(m.toLowerCase()));
  const m = forts.length ? forts : mots;
  if (m.length > 1) return (m[0][0] + m[1][0]).toUpperCase();
  return m.length ? m[0][0].toUpperCase() + m[0].slice(1, 2).toLowerCase() : '?';
}
