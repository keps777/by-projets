// Règles de Winning Muslim (spec §30) : fonctions pures.
import { ajouterJours, ecartJours } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import type { AmiFiche, Appris, NoteFiche, QuestionId } from './modele.ts';

export const NIVEAU_PRET = 3;

/** Niveau d'une question : un cran par jour différent avec une bonne réponse, trois au plus. */
export const niveau = (appris: Appris, q: QuestionId): number => Math.min(NIVEAU_PRET, new Set(appris[q] ?? []).size);

export const pretes = (appris: Appris, ids: QuestionId[]): number => ids.filter((q) => niveau(appris, q) === NIVEAU_PRET).length;

export function compterQuestions(notes: NoteFiche[]): Map<QuestionId, number> {
  const total = new Map<QuestionId, number>();
  for (const n of notes) if (n.question && n.question !== 'autre') total.set(n.question, (total.get(n.question) ?? 0) + 1);
  return total;
}

/** La question à travailler : pas encore prête, la plus souvent posée, sinon la première de la liste. */
export function aMaitriser(ids: QuestionId[], appris: Appris, notes: NoteFiche[]): QuestionId | null {
  const demandes = compterQuestions(notes);
  return ids.filter((q) => niveau(appris, q) < NIVEAU_PRET)
    .sort((a, b) => (demandes.get(b) ?? 0) - (demandes.get(a) ?? 0))[0] ?? null;
}

/** Jours de prière parmi les `n` derniers jours, aujourd'hui compris. */
export const joursPries = (prie: Jour[], jour: Jour, n = 30): number =>
  new Set(prie.filter((j) => j <= jour && ecartJours(j, jour) < n)).size;

/** Ajoute ou retire un jour (« J'ai prié » se reprend). */
export const basculerJour = (jours: Jour[], jour: Jour): Jour[] =>
  jours.includes(jour) ? jours.filter((j) => j !== jour) : [...jours, jour].sort();

/** L'ami dont le rendez-vous est le plus proche, à partir d'aujourd'hui. */
export function prochaineRencontre(amis: AmiFiche[], jour: Jour): AmiFiche | null {
  return amis.filter((a) => a.jour !== null && a.jour >= jour)
    .sort((a, b) => (`${a.jour} ${a.heure}` < `${b.jour} ${b.heure}` ? -1 : 1))[0] ?? null;
}

/** Pour qui prier : d'abord le prochain rendez-vous, puis celui qui attend depuis le plus longtemps. Null si tous l'ont été. */
export function amiDuJour(amis: AmiFiche[], jour: Jour): AmiFiche | null {
  const restent = amis.filter((a) => !a.prie.includes(jour));
  const rdv = prochaineRencontre(restent, jour);
  if (rdv && ecartJours(jour, rdv.jour ?? jour) <= 7) return rdv;
  const dernier = (a: AmiFiche) => a.prie[a.prie.length - 1] ?? '';
  return [...restent].sort((a, b) => dernier(a).localeCompare(dernier(b)))[0] ?? null;
}

const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const format = (j: Jour, o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('fr-CA', { ...o, timeZone: 'UTC' }).format(new Date(`${j}T12:00:00Z`));

export const jourEnLettres = (j: Jour): string => {
  const t = format(j, { weekday: 'long', day: 'numeric', month: 'long' });
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export const jourCourt = (j: Jour): string => format(j, { day: 'numeric', month: 'short' });
export const moisEnLettres = (j: Jour): string => format(j, { month: 'long' });

/** « aujourd’hui », « demain », « jeudi » dans la semaine, sinon « 12 janv. ». */
export function quand(j: Jour, jour: Jour): string {
  const d = ecartJours(jour, j);
  if (d === 0) return 'aujourd’hui';
  if (d === 1) return 'demain';
  if (d > 1 && d < 7) return JOURS[(new Date(`${j}T12:00:00Z`).getUTCDay() + 6) % 7];
  return jourCourt(j);
}

/** « 17:00 » s'affiche « 17 h », « 17:30 » « 17 h 30 ». */
export function heureCourte(h: string): string {
  const m = /^(\d{1,2}):(\d{2})$/.exec(h);
  return m ? `${Number(m[1])} h${m[2] === '00' ? '' : ` ${m[2]}`}` : '';
}

export type Semaine = 'rencontre' | 'priere' | 'vide';

/** Le numéro (0 à 51) de la semaine d'un jour dans son année, par tranches de sept jours depuis le 1er janvier. */
export const rangSemaine = (j: Jour): number => Math.min(51, Math.floor(ecartJours(`${j.slice(0, 4)}-01-01`, j) / 7));

export function annee(an: string, notes: NoteFiche[], amis: AmiFiche[]) {
  const dans = (j: Jour) => j.startsWith(`${an}-`);
  const conversations = notes.filter((n) => n.rencontre && dans(n.jour));
  const prieres = new Set(amis.flatMap((a) => a.prie).filter(dans));
  const semaines: Semaine[] = Array.from({ length: 52 }, () => 'vide');
  for (const j of prieres) semaines[rangSemaine(j)] = 'priere';
  for (const n of conversations) semaines[rangSemaine(n.jour)] = 'rencontre';
  return { conversations: conversations.length, amis: amis.length, joursDePriere: prieres.size, semaines };
}

export const debutSemaine = (an: string, rang: number): Jour => ajouterJours(`${an}-01-01`, rang * 7);
