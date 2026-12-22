// RDQD (spec §21) : « là où j'en suis », projets, heures, semaine, recherche, zones méditées. Fonctions pures.
import type { Jour } from '@core/types.ts';
import { LIVRES } from '@core/bible.ts';
import { ajouterJours, jourSemaine, lundiDe } from '@core/dates.ts';
import type { Bloc, Lieu, Rencontre } from './modele.ts';
import { nomLivreBloc, refBloc } from './modele.ts';
import { dateCourte } from './texte.ts';

/** Départ quand il n'y a encore rien : Jean 1. */
export const DEPART: Lieu = { l: 42, c: 1, v: 1 };

/** Le verset qui suit un passage (chapitre suivant, puis livre suivant, quand le chapitre est fini). */
export function apres(b: Pick<Bloc, 'l' | 'c' | 'a' | 'nb'>): Lieu {
  if (b.a > 0 && (!b.nb || b.a < b.nb)) return { l: b.l, c: b.c, v: b.a + 1 };
  return b.c < LIVRES[b.l].chapitres ? { l: b.l, c: b.c + 1, v: 1 } : { l: (b.l + 1) % 66, c: 1, v: 1 };
}

/**
 * Où reprendre après une rencontre : après le passage le plus avancé du livre lu ; si l'on est passé à un chapitre plus loin
 * sans rien écrire, c'est lui. Sans aucun point, on reste sur le passage ouvert.
 */
export function repriseDe(blocs: Bloc[], lecture: Lieu): Lieu {
  const duLivre = blocs.filter((b) => b.l === lecture.l);
  const liste = duLivre.length ? duLivre : blocs;
  if (!liste.length) return lecture;
  const loin = [...liste].sort((x, y) => y.c - x.c || y.a - x.a)[0];
  return duLivre.length && lecture.c > loin.c ? lecture : apres(loin);
}

export interface Projet {
  id: string; genre: 'livre' | 'theme'; nom: string; livre: number | null;
  /** Livre : chapitres par rencontre. Thème : nombre de rencontres prévues. */
  rythme: number;
  cree: Jour; suspendu: boolean;
}

const chronologie = (rs: Rencontre[]): Rencontre[] => [...rs].sort((x, y) => (x.jour + String(x.debut ?? 0).padStart(4, '0')).localeCompare(y.jour + String(y.debut ?? 0).padStart(4, '0')));

/** Position d'un projet « livre » : la suite de la dernière rencontre qui a touché ce livre. null = livre terminé. */
export function positionLivre(p: Projet, rencontres: Rencontre[]): Lieu | null {
  const l = p.livre ?? 0;
  const touche = chronologie(rencontres).filter((r) => r.jour >= p.cree && (r.projet === p.id || r.blocs.some((b) => b.l === l))).reverse();
  for (const r of touche) {
    const duLivre = r.blocs.filter((b) => b.l === l);
    const lieu = duLivre.length ? repriseDe(duLivre, r.reprise?.l === l ? r.reprise : { l, c: 1, v: 1 }) : r.projet === p.id ? r.reprise : null;
    if (!lieu) continue;
    if (lieu.l === l) return lieu;
    if (duLivre.some((b) => b.c === LIVRES[l].chapitres)) return null;
  }
  return { l, c: 1, v: 1 };
}

export interface Proposition { lieu: Lieu; projet: Projet | null }

/** Le passage proposé : le projet « livre » le plus récemment suivi, sinon la suite de la dernière rencontre, sinon Jean 1. */
export function proposer(rencontres: Rencontre[], projets: Projet[]): Proposition {
  const dernier = (p: Projet) => chronologie(rencontres.filter((r) => r.projet === p.id)).pop()?.jour ?? p.cree;
  const actifs = projets.filter((p) => p.genre === 'livre' && !p.suspendu).sort((a, b) => dernier(b).localeCompare(dernier(a)) || b.cree.localeCompare(a.cree));
  for (const p of actifs) { const lieu = positionLivre(p, rencontres); if (lieu) return { lieu, projet: p }; }
  const theme = projets.find((p) => p.genre === 'theme' && !p.suspendu) ?? null;
  const suite = chronologie(rencontres).reverse().find((r) => r.reprise)?.reprise;
  return { lieu: suite ?? DEPART, projet: theme };
}

/** Ajoute `n` jours de semaine (lundi à vendredi) après `j`. */
export function apresJoursOuvres(j: Jour, n: number): Jour {
  let d = j;
  for (let k = n; k > 0;) { d = ajouterJours(d, 1); if (jourSemaine(d) < 5) k--; }
  return d;
}

export interface Avancee { faits: number; total: number; chapitres: Set<number>; position: Lieu | null; fin: Jour | null }

/** Avancement d'un projet : chapitres médités (livre) ou rencontres tenues (thème), et date de fin au rythme choisi. */
export function avancee(p: Projet, rencontres: Rencontre[], auj: Jour): Avancee {
  if (p.genre === 'theme') {
    const faits = rencontres.filter((r) => r.projet === p.id).length;
    return { faits, total: p.rythme, chapitres: new Set(), position: null, fin: faits >= p.rythme ? null : apresJoursOuvres(auj, p.rythme - faits) };
  }
  const l = p.livre ?? 0;
  const total = LIVRES[l].chapitres;
  const position = positionLivre(p, rencontres);
  const chapitres = new Set(rencontres.filter((r) => r.jour >= p.cree).flatMap((r) => r.blocs.filter((b) => b.l === l).map((b) => b.c)));
  if (position && position.v > 1) chapitres.delete(position.c);
  const faits = position ? chapitres.size : total;
  // Ce qui reste compte les chapitres à partir de la position : les chapitres sautés ne sont pas réclamés.
  const reste = position ? total - position.c + 1 : 0;
  return { faits, total, chapitres, position, fin: reste ? apresJoursOuvres(auj, Math.ceil(reste / Math.max(1, p.rythme))) : null };
}

/** Au-delà de ce silence, on retient l'heure de la dernière action comme heure de fin (rencontre laissée ouverte). */
export const SILENCE_MAX_MS = 3 * 3600_000;
export const finRetenue = (activite: number, maintenant: number): { fin: number; oubliee: boolean } =>
  maintenant - activite > SILENCE_MAX_MS ? { fin: activite, oubliee: true } : { fin: maintenant, oubliee: false };

/** « 04:12 », « 1:02:03 ». */
export function chrono(secondes: number): string {
  const s = Math.max(0, Math.floor(secondes));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  const d2 = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${d2(m)}:${d2(s % 60)}` : `${d2(m)}:${d2(s % 60)}`;
}

export interface JourSemaine { jour: Jour; lettre: string; fait: boolean; aujourdhui: boolean; futur: boolean }
export const semaine = (auj: Jour, faits: ReadonlySet<Jour>): JourSemaine[] =>
  ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((lettre, i) => { const jour = ajouterJours(lundiDe(auj), i); return { jour, lettre, fait: faits.has(jour), aujourdhui: jour === auj, futur: jour > auj }; });

const plat = (t: string): string => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/’/g, '\'');

/** Recherche dans le cahier : tous les mots, sans accents ni casse, du plus récent au plus ancien. */
export function chercher(rencontres: Rencontre[], question: string): Rencontre[] {
  const mots = plat(question).split(/\s+/).filter(Boolean);
  const texteDe = (r: Rencontre) => plat([dateCourte(r.jour), r.libre, r.priere, r.pas, ...r.blocs.flatMap((b) => [refBloc(b), nomLivreBloc(b), b.cite, ...b.points.map((p) => p.t)])].join('\n'));
  return chronologie(rencontres).reverse().filter((r) => !mots.length || mots.every((m) => texteDe(r).includes(m)));
}

/** Pour chaque « livre.chapitre » : les rencontres qui y ont écrit, de la plus récente à la plus ancienne. */
export function zones(rencontres: Rencontre[]): Map<string, Rencontre[]> {
  const m = new Map<string, Rencontre[]>();
  for (const r of chronologie(rencontres).reverse()) for (const k of new Set(r.blocs.map((b) => `${b.l}.${b.c}`))) m.set(k, [...(m.get(k) ?? []), r]);
  return m;
}
