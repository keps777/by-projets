// Calculs de « Dévorer » (spec §23), sans interface ni magasin : page atteinte, rythme, statut, année, relecture espacée.
import { ajouterJours, ecartJours, lundiDe } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';

/** Une saisie du projet du point CL : temps (secondes), pages par livre et pages saisies sans livre. */
export interface Seance { id: string; jour: Jour; cree: string; temps: number; livres: Record<string, number>; pages: number }

export interface SaisieBrute { id: string; jour: Jour; created_at: string }
export interface ValeurBrute { saisie_id: string; cle: string; valeur_num: number | null }

/** Range les valeurs des saisies comme le rapport les lit : « livre:<id> » (pages), « temps », « nombre:pages ». */
export function seancesDe(saisies: SaisieBrute[], valeurs: ValeurBrute[]): Seance[] {
  const par = new Map<string, Seance>(saisies.map((s) => [s.id, { id: s.id, jour: s.jour, cree: s.created_at, temps: 0, livres: {}, pages: 0 }]));
  for (const v of valeurs) {
    const s = par.get(v.saisie_id);
    const n = Number(v.valeur_num ?? 0);
    if (!s || !n) continue;
    if (v.cle === 'temps') s.temps += n;
    else if (v.cle === 'nombre:pages') s.pages += n;
    else if (v.cle.startsWith('livre:')) { const id = v.cle.slice(6); s.livres[id] = (s.livres[id] ?? 0) + n; }
  }
  return [...par.values()].sort((a, b) => a.jour.localeCompare(b.jour) || a.cree.localeCompare(b.cree));
}

export const pagesDeLaSeance = (s: Seance): number => s.pages + Object.values(s.livres).reduce((t, n) => t + n, 0);

/** Page atteinte : pages lues avant le suivi + toutes les lectures. Même calcul que la ligne du rapport. */
export const pageDe = (livre: { id: string; depart: number }, seances: Seance[]): number =>
  seances.reduce((t, s) => t + (s.livres[livre.id] ?? 0), livre.depart || 0);

/** Jour où le total a été atteint (null : pas fini, total inconnu, ou fini avant le suivi). */
export function finiLe(livre: { id: string; depart: number; total: number | null }, seances: Seance[]): Jour | null {
  if (!livre.total || (livre.depart || 0) >= livre.total) return null;
  let cumul = livre.depart || 0;
  for (const s of seances) {
    cumul += s.livres[livre.id] ?? 0;
    if (cumul >= livre.total) return s.jour;
  }
  return null;
}

export type Statut = 'encours' | 'fini' | 'cote';
export function statutDe(l: { total: number | null; actif: boolean }, page: number): Statut {
  if (l.total && page >= l.total) return 'fini';
  return l.actif ? 'encours' : 'cote';
}

export function dernierJour(id: string, seances: Seance[]): Jour | null {
  for (let i = seances.length - 1; i >= 0; i--) if (seances[i].livres[id]) return seances[i].jour;
  return null;
}

/** Pages par jour sur ce livre depuis deux semaines (au moins trois jours comptés, pour ne pas s'emballer). */
export function rythmeDuLivre(id: string, seances: Seance[], auj: Jour): number | null {
  const depuis = ajouterJours(auj, -13);
  const recentes = seances.filter((s) => s.jour >= depuis && s.jour <= auj && s.livres[id]);
  if (!recentes.length) return null;
  const pages = recentes.reduce((t, s) => t + s.livres[id], 0);
  return pages / Math.max(3, ecartJours(recentes[0].jour, auj) + 1);
}

export const finPrevue = (reste: number, parJour: number | null, auj: Jour): Jour | null =>
  reste > 0 && parJour && parJour > 0 ? ajouterJours(auj, Math.ceil(reste / parJour)) : null;

/** Pages par heure, tirées des séances qui ont à la fois un temps et des pages (au moins dix minutes au total). */
export function vitesse(seances: Seance[]): number | null {
  let pages = 0, temps = 0;
  for (const s of seances) {
    const p = pagesDeLaSeance(s);
    if (p > 0 && s.temps > 0) { pages += p; temps += s.temps; }
  }
  return temps >= 600 ? pages / (temps / 3600) : null;
}

/** Temps passé sur un livre (une saisie qui porte deux livres est partagée au prorata des pages). */
export function tempsDuLivre(id: string, seances: Seance[]): number {
  let t = 0;
  for (const s of seances) if (s.livres[id]) t += s.temps * (s.livres[id] / pagesDeLaSeance(s));
  return Math.round(t);
}

/** Jours consécutifs de lecture jusqu'à aujourd'hui (ou hier, tant que la journée n'est pas finie). */
export function serie(jours: ReadonlySet<Jour>, auj: Jour): number {
  let j = jours.has(auj) ? auj : ajouterJours(auj, -1);
  let n = 0;
  while (jours.has(j)) { n++; j = ajouterJours(j, -1); }
  return n;
}

export const joursLus = (seances: Seance[]): Set<Jour> => new Set(seances.filter((s) => s.temps > 0 || pagesDeLaSeance(s) > 0).map((s) => s.jour));

export interface Annee { pages: number; secondes: number; jours: number; finis: number; semaines: { lundi: Jour; pages: number }[] }

export function chiffresDeLAnnee(annee: string, seances: Seance[], fins: (Jour | null | undefined)[], auj: Jour): Annee {
  const de = seances.filter((s) => s.jour.startsWith(annee));
  const lundi = lundiDe(auj);
  const semaines = Array.from({ length: 12 }, (_, i) => ({ lundi: ajouterJours(lundi, -7 * (11 - i)), pages: 0 }));
  for (const s of seances) {
    const w = semaines.find((x) => x.lundi === lundiDe(s.jour));
    if (w) w.pages += pagesDeLaSeance(s);
  }
  return {
    pages: de.reduce((t, s) => t + pagesDeLaSeance(s), 0),
    secondes: de.reduce((t, s) => t + s.temps, 0),
    jours: joursLus(de).size,
    finis: fins.filter((f) => f?.startsWith(annee)).length,
    semaines
  };
}

/** Avance (positive) ou retard (négatif), en livres, sur un objectif annuel réparti sur l'année. */
export function ecartObjectif(finis: number, objectif: number, auj: Jour): number {
  const debut = `${auj.slice(0, 4)}-01-01`, fin = `${auj.slice(0, 4)}-12-31`;
  const attendu = (objectif * (ecartJours(debut, auj) + 1)) / (ecartJours(debut, fin) + 1);
  return finis - Math.floor(attendu);
}

/** Retrait de pages saisies (page corrigée à la baisse) : des séances les plus récentes vers les plus anciennes. */
export function retraitPages(id: string, seances: Seance[], aRetirer: number): { modifs: { saisie: string; reste: number }[]; surDepart: number } {
  const modifs: { saisie: string; reste: number }[] = [];
  let n = aRetirer;
  for (let i = seances.length - 1; i >= 0 && n > 0; i--) {
    const v = seances[i].livres[id];
    if (!v || v <= 0) continue;
    const pris = Math.min(v, n);
    modifs.push({ saisie: seances[i].id, reste: v - pris });
    n -= pris;
  }
  return { modifs, surDepart: n };
}

// ------------------------------------------------------------------ notes et relecture espacée

export type TypeNote = 'citation' | 'idee' | 'question' | 'vivre';
export const TYPES: { id: TypeNote; nom: string; pluriel: string; invite: string }[] = [
  { id: 'citation', nom: 'Citation', pluriel: 'Citations', invite: 'La phrase, telle qu’elle est écrite' },
  { id: 'idee', nom: 'Idée', pluriel: 'Idées', invite: 'Ce que tu comprends, avec tes mots' },
  { id: 'question', nom: 'Question', pluriel: 'Questions', invite: 'Ce que tu veux éclaircir' },
  { id: 'vivre', nom: 'À vivre', pluriel: 'À vivre', invite: 'Un acte précis, faisable' }
];
export const nomDuType = (t: TypeNote) => TYPES.find((x) => x.id === t)?.nom ?? 'Note';

export interface NoteLecture {
  livre: string | null; type: TypeNote; texte: string; page: number | null; jour: Jour;
  /** Relecture espacée : marche atteinte et prochain jour. */
  rang: number; prochain: Jour;
  /** Jour où le pas a été vécu (notes « À vivre »). */
  vecu?: Jour | null;
}

export const ECARTS = [1, 3, 7, 14, 30, 90, 180];

export const nouvelleNote = (n: { livre: string | null; type: TypeNote; texte: string; page?: number | null }, jour: Jour): NoteLecture =>
  ({ livre: n.livre, type: n.type, texte: n.texte.trim(), page: n.page ?? null, jour, rang: 0, prochain: ajouterJours(jour, ECARTS[0]) });

/** « Je m'en souviens » éloigne la prochaine relecture ; « Revoir demain » repart du début. */
export function relue<T extends { rang: number; prochain: Jour }>(n: T, su: boolean, auj: Jour): T {
  const rang = su ? Math.min(n.rang + 1, ECARTS.length - 1) : 0;
  return { ...n, rang, prochain: ajouterJours(auj, ECARTS[rang]) };
}

export const aRelire = <T extends { prochain: Jour }>(notes: T[], auj: Jour): T[] =>
  notes.filter((n) => n.prochain <= auj).sort((a, b) => a.prochain.localeCompare(b.prochain));

// ------------------------------------------------------------------ projets de lecture

export interface ProjetLecture {
  titre: string; but: string;
  /** Un livre toutes les `semaines` semaines, à partir de `debut`. */
  semaines: number; debut: Jour;
  /** Un créneau par livre : identifiant d'un livre suivi ou à lire, null tant qu'il n'est pas choisi. */
  livres: (string | null)[];
}

export type EtatCreneau = 'fait' | 'courant' | 'retard' | 'avenir';
export interface Creneau { i: number; debut: Jour; fin: Jour; ref: string | null; etat: EtatCreneau }

export function creneaux(p: ProjetLecture, fini: (ref: string) => boolean, auj: Jour): Creneau[] {
  const duree = Math.max(1, p.semaines) * 7;
  return p.livres.map((ref, i) => {
    const debut = ajouterJours(p.debut, i * duree), fin = ajouterJours(debut, duree - 1);
    const etat: EtatCreneau = ref && fini(ref) ? 'fait' : auj > fin ? 'retard' : auj >= debut ? 'courant' : 'avenir';
    return { i, debut, fin, ref, etat };
  });
}

/** Le créneau à lire maintenant : le plus ancien non fini parmi ceux déjà ouverts, sinon le premier à venir. */
export const creneauActuel = (c: Creneau[]): Creneau | null => c.find((x) => x.etat === 'retard') ?? c.find((x) => x.etat === 'courant') ?? c.find((x) => x.etat === 'avenir') ?? null;

// ------------------------------------------------------------------ synthèse et enseignement

export interface Synthese { phrase: string; idees: string[]; acte: string; pour: string; le: Jour; prochain: Jour | null; rang: number }

export interface Partie { de: number; a: number; titre: string; texte: string }

/** Un exposé de cinq minutes (300 s) tiré de la synthèse et des notes. Les parties sans matière disent quoi préparer. */
export function planCinqMinutes(titre: string, s: Synthese | null, notes: Pick<NoteLecture, 'type' | 'texte'>[], pourquoi: string): Partie[] {
  const un = (t: TypeNote) => notes.find((n) => n.type === t)?.texte ?? '';
  const idees = (s?.idees ?? []).map((x) => x.trim()).filter(Boolean);
  const retenues = idees.length ? idees : notes.filter((n) => n.type === 'idee').slice(0, 3).map((n) => n.texte);
  const citation = un('citation');
  const parties: { duree: number; titre: string; texte: string }[] = [
    { duree: 40, titre: 'Ouvre par une question', texte: un('question') || pourquoi || `Pourquoi lire « ${titre} » ?` },
    { duree: 30, titre: 'Le livre en une phrase', texte: s?.phrase.trim() || 'Dis en une phrase ce que ce livre affirme.' },
    ...[0, 1, 2].map((i) => ({ duree: 50, titre: `Idée ${i + 1}`, texte: retenues[i] ?? 'Une idée, puis un exemple tiré de ta vie.' })),
    { duree: 30, titre: 'Lis une citation', texte: citation || 'Choisis une phrase du livre et lis-la lentement.' },
    { duree: 50, titre: 'Envoie vers un acte', texte: s?.acte.trim() || un('vivre') || 'Propose un pas précis, à vivre cette semaine.' }
  ];
  let t = 0;
  return parties.map((p) => ({ de: t, a: (t += p.duree), titre: p.titre, texte: p.texte }));
}

export const minutesSecondes = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function texteDuPlan(titre: string, plan: Partie[]): string {
  return [`${titre} · 5 minutes`, '', ...plan.map((p) => `${minutesSecondes(p.de)}  ${p.titre}\n${p.texte}`)].join('\n');
}

// ------------------------------------------------------------------ écriture des durées et des jours

/** « 45 s », « 25 min », « 2 h 05 ». */
export function duree(secondes: number): string {
  if (secondes < 60) return `${Math.round(secondes)} s`;
  const m = Math.round(secondes / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
}

export function chronoTexte(secondes: number): string {
  const h = Math.floor(secondes / 3600), m = Math.floor((secondes % 3600) / 60), s = secondes % 60;
  const mm = String(m).padStart(2, '0'), ss = String(s).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

const format = (j: Jour, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-CA', { ...o, timeZone: 'UTC' }).format(new Date(`${j}T12:00:00Z`));
/** La même date en fin de phrase : un seul point (« 3 janv. »). */
export const enFinDePhrase = (date: string) => date.replace(/\.?$/, '.');
export const jourCourt = (j: Jour) => format(j, { day: 'numeric', month: 'short' });
export const jourLong = (j: Jour) => format(j, { weekday: 'long', day: 'numeric', month: 'long' });
/** « 3 janv. », avec l'année quand elle diffère. */
export const jourDit = (j: Jour, auj: Jour) => format(j, { day: 'numeric', month: 'short', ...(j.slice(0, 4) === auj.slice(0, 4) ? {} : { year: 'numeric' }) });
