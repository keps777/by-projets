// RDQD (spec §21) : types de la rencontre et opérations pures sur les points ancrés aux versets.
import type { Jour } from '@core/types.ts';
import { LIVRES } from '@core/bible.ts';

export type Genre = 'point' | 'question' | 'priere' | 'obeir';
export const GENRES: { id: Genre; nom: string; invite: string }[] = [
  { id: 'point', nom: 'Point', invite: 'Qu’est-ce que tu vois ?' },
  { id: 'question', nom: 'Question', invite: 'Ta question à creuser' },
  { id: 'priere', nom: 'Prière', invite: 'Ta prière à partir de ce verset' },
  { id: 'obeir', nom: 'Obéir', invite: 'Ce que tu vas faire' }
];
export const nomGenre = (g: Genre): string => GENRES.find((x) => x.id === g)?.nom ?? 'Point';

export interface Point { id: string; g: Genre; cle: boolean; t: string }
/** Un passage annoté : livre (0 à 65), chapitre, plage de versets (0 = chapitre entier), citation gardée telle que lue. */
export interface Bloc { id: string; l: number; c: number; de: number; a: number; cite: string; /** Nombre de versets du chapitre (0 = inconnu). */ nb: number; /** Nom du livre affiché (dépend de la version). */ nom?: string; points: Point[] }
export interface Lieu { l: number; c: number; v: number }

/** Les étapes de la liste (voir `liste.ts`) : attente, lecture, méditation, prières, titre. */
export type Etape = 0 | 1 | 2 | 3 | 4;
export type Quand = 'aujourdhui' | 'demain';

/** La rencontre en cours : écrite sur l'appareil à chaque frappe, elle survit au rechargement. */
export interface Brouillon {
  id: string; jour: Jour; debut: number; activite: number; etape: Etape;
  objectif: number | null; version: string; lecture: Lieu; blocs: Bloc[];
  /** Point en cours de frappe, et le bloc auquel il appartient. */
  saisie: { bloc: string; texte: string; genre: Genre; cle?: boolean };
  priere: string; pries: string[]; pas: string; quand: Quand; projet: string | null;
  /** La liste : le texte de l'attente, le passage pas encore ajouté, les prières par point, le titre. */
  attente?: string; colle?: string; prieres?: Record<string, string>; titre?: string;
  /** Le lieu de la rencontre (« ma chambre »), écrit par la personne. */
  endroit?: string;
  /** Millisecondes passées dans chaque étape, et depuis quand l'étape ouverte court. */
  passe?: number[]; depuis?: number;
  /** Clé du chrono partagé avec Luther Life, et s'il a été lancé par cette rencontre. */
  chrono: string | null; chronoAMoi: boolean;
}

/** Une rencontre terminée (fiche `rdqd:r:<id>`). */
export interface Rencontre {
  id: string; jour: Jour; /** Minutes depuis minuit ; null si inconnues. */ debut: number | null; fin: number | null; secondes: number;
  blocs: Bloc[]; libre: string; priere: string; pas: string; pasJour: Jour | null; obeissance: string | null;
  projet: string | null; saisie: string | null; reprise: Lieu | null; source: 'app' | 'colle';
  /** La page du cahier « RDQD » écrite pour cette rencontre. */
  note?: string | null; titre?: string; endroit?: string;
}

export const nomLivreBloc = (b: Pick<Bloc, 'l' | 'nom'>): string => b.nom ?? LIVRES[b.l]?.nom ?? '?';

/** « Actes 3:6-7 », « Actes 3:12 », « Psaumes 23 » (chapitre entier). */
export const refBloc = (b: Pick<Bloc, 'l' | 'c' | 'de' | 'a' | 'nom'>): string =>
  `${nomLivreBloc(b)} ${b.c}${b.de ? `:${b.de}${b.a > b.de ? '-' + b.a : ''}` : ''}`;

/** Titre court d'une rencontre : « Actes 3:6-16 », « Actes 3 · Jean 1 ». */
export function titreRefs(blocs: Bloc[]): string {
  const chap = new Map<string, Bloc[]>();
  for (const b of blocs) { const k = `${b.l}.${b.c}`; chap.set(k, [...(chap.get(k) ?? []), b]); }
  return [...chap.values()].map((bs) => {
    const de = Math.min(...bs.map((b) => b.de)), a = Math.max(...bs.map((b) => b.a));
    return refBloc({ ...bs[0], de, a });
  }).join(' · ');
}

export const citer = (versets: string[], de: number, a: number): string => versets.slice(de - 1, a).join(' ').replace(/\s+/g, ' ').trim();

export const trier = (blocs: Bloc[]): Bloc[] => [...blocs].sort((x, y) => x.l - y.l || x.c - y.c || x.de - y.de);

export const blocDuVerset = (blocs: Bloc[], l: number, c: number, v: number): Bloc | undefined => blocs.find((b) => b.l === l && b.c === c && b.de <= v && b.a >= v);

export const remplacer = (blocs: Bloc[], id: string, f: (b: Bloc) => Bloc): Bloc[] => blocs.map((b) => (b.id === id ? f(b) : b));

/** Ajoute un point (texte non vide) à la fin du bloc. */
export function ajouterPoint(blocs: Bloc[], blocId: string, texte: string, genre: Genre, id: string, cle = false): Bloc[] {
  const t = texte.trim();
  return t ? remplacer(blocs, blocId, (b) => ({ ...b, points: [...b.points, { id, g: genre, cle, t }] })) : blocs;
}

export const changerPoint = (blocs: Bloc[], pointId: string, patch: Partial<Point>): Bloc[] =>
  blocs.map((b) => (b.points.some((p) => p.id === pointId) ? { ...b, points: b.points.map((p) => (p.id === pointId ? { ...p, ...patch } : p)) } : b));

/** Retire les points vidés ; un bloc sans point disparaît (sauf celui qu'on garde). */
export const nettoyerBlocs = (blocs: Bloc[], garder: string | null = null): Bloc[] =>
  blocs.map((b) => ({ ...b, points: b.points.filter((p) => p.t.trim()) })).filter((b) => b.points.length || b.id === garder);

/** La plage peut-elle s'étendre au verset `v` du chapitre sans chevaucher un autre passage ? */
const libre = (blocs: Bloc[], b: Bloc, v: number): boolean => v >= 1 && (!b.nb || v <= b.nb) && !blocs.some((x) => x.id !== b.id && x.l === b.l && x.c === b.c && x.de <= v && x.a >= v);
export const peutEtendre = (blocs: Bloc[], b: Bloc): { avant: boolean; apres: boolean; reduire: boolean } =>
  ({ avant: b.de > 1 && libre(blocs, b, b.de - 1), apres: b.de > 0 && libre(blocs, b, b.a + 1), reduire: b.a > b.de });

/** Change la plage d'un bloc et recompose la citation à partir du texte du chapitre. */
export const fixerPlage = (blocs: Bloc[], id: string, de: number, a: number, versets: string[]): Bloc[] =>
  remplacer(blocs, id, (b) => ({ ...b, de, a, cite: citer(versets, de, a) }));

export interface Vu { point: Point; ref: string }
export const tousLesPoints = (blocs: Bloc[]): Vu[] => trier(blocs).flatMap((b) => b.points.map((point) => ({ point, ref: refBloc(b) })));
/** Ce qu'on met en avant : les points clés ★, sinon tous les points. */
export function aPrier(blocs: Bloc[]): Vu[] {
  const tous = tousLesPoints(blocs);
  const cles = tous.filter((v) => v.point.cle);
  return cles.length ? cles : tous;
}
export const nbPoints = (blocs: Bloc[]): number => blocs.reduce((n, b) => n + b.points.length, 0);
