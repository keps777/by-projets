// Ce que le lecteur garde (spec §23) : notes et relecture espacée, projets de lecture, synthèse et exposé.
import { ajouterJours, ecartJours, joursDuMois } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';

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
  /** Fil : un thème libre qui relie des notes entre livres. */
  fil?: string | null;
  /** Photos de la note (identifiants de médias). */
  photos?: string[];
  /** Jour où le pas a été vécu (notes « À vivre »). */
  vecu?: Jour | null;
}

export const ECARTS = [1, 3, 7, 14, 30, 90, 180];

export interface SaisieNote { livre: string | null; type: TypeNote; texte: string; page?: number | null; fil?: string | null; photos?: string[] }

export const nouvelleNote = (n: SaisieNote, jour: Jour): NoteLecture =>
  ({ livre: n.livre, type: n.type, texte: n.texte.trim(), page: n.page ?? null, jour, rang: 0, prochain: ajouterJours(jour, ECARTS[0]), ...(n.fil?.trim() ? { fil: n.fil.trim() } : {}), ...(n.photos?.length ? { photos: n.photos } : {}) });

/** « Je m'en souviens » éloigne la prochaine relecture ; « Revoir demain » repart du début. */
export function relue<T extends { rang: number; prochain: Jour }>(n: T, su: boolean, auj: Jour): T {
  const rang = su ? Math.min(n.rang + 1, ECARTS.length - 1) : 0;
  return { ...n, rang, prochain: ajouterJours(auj, ECARTS[rang]) };
}

export const aRelire = <T extends { prochain: Jour }>(notes: T[], auj: Jour): T[] =>
  notes.filter((n) => n.prochain <= auj).sort((a, b) => a.prochain.localeCompare(b.prochain));

// ------------------------------------------------------------------ projets de lecture

export type UniteObjectif = 'livres' | 'pages' | 'minutes';
export type PeriodeObjectif = 'jour' | 'semaine' | 'mois' | 'an';
/** « 5 livres par semaine », « 30 minutes par jour », « 100 pages toutes les 2 semaines ». */
export interface ObjectifProjet { nombre: number; unite: UniteObjectif; periode: PeriodeObjectif; /** Toutes les `tous` périodes (1 : chaque). */ tous: number }

export interface ProjetLecture {
  titre: string; but: string;
  /** Anciens projets : un livre toutes les `semaines` semaines. `objectif` passe avant quand il est là. */
  semaines: number; debut: Jour;
  objectif?: ObjectifProjet;
  /** Un créneau par livre : identifiant d'un livre suivi ou à lire, null tant qu'il n'est pas choisi. */
  livres: (string | null)[];
}

export const objectifDe = (p: Pick<ProjetLecture, 'semaines' | 'objectif'>): ObjectifProjet =>
  p.objectif ?? { nombre: 1, unite: 'livres', periode: 'semaine', tous: Math.max(1, p.semaines) };

const NOMS: Record<PeriodeObjectif, [un: string, plusieurs: string]> = { jour: ['jour', 'jours'], semaine: ['semaine', 'semaines'], mois: ['mois', 'mois'], an: ['an', 'ans'] };
export const nomPeriode = (periode: PeriodeObjectif, n = 1): string => NOMS[periode][n > 1 ? 1 : 0];
export const nomUnite = (unite: UniteObjectif, n: number): string => (n > 1 ? unite : unite.slice(0, -1));

export function objectifDit(p: Pick<ProjetLecture, 'semaines' | 'objectif'>): string {
  const { nombre, unite, periode, tous } = objectifDe(p);
  const rythme = tous === 1 ? `par ${nomPeriode(periode)}` : `${periode === 'semaine' ? 'toutes' : 'tous'} les ${tous} ${nomPeriode(periode, tous)}`;
  return `${nombre} ${nomUnite(unite, nombre)} ${rythme}`;
}

/** `n` mois après `j`, ramené au dernier jour du mois quand le quantième n'existe pas. */
function ajouterMois(j: Jour, n: number): Jour {
  const [a, m, q] = j.split('-').map(Number);
  const rang = a * 12 + m - 1 + n;
  const mois = `${Math.floor(rang / 12)}-${String((rang % 12) + 1).padStart(2, '0')}`;
  return `${mois}-${String(Math.min(q, joursDuMois(mois))).padStart(2, '0')}`;
}

/** Premier jour de la période de rang `k` (0 : celle qui commence à `debut`). */
export function debutPeriode(debut: Jour, periode: PeriodeObjectif, k: number): Jour {
  if (periode === 'jour') return ajouterJours(debut, k);
  if (periode === 'semaine') return ajouterJours(debut, k * 7);
  return ajouterMois(debut, periode === 'mois' ? k : k * 12);
}

/** Rang de la période (de `tous` périodes) où tombe le jour ; -1 avant le début. */
export function rangPeriode(debut: Jour, periode: PeriodeObjectif, tous: number, jour: Jour): number {
  if (jour < debut) return -1;
  const jours = ecartJours(debut, jour);
  let k = Math.floor(jours / ({ jour: 1, semaine: 7, mois: 31, an: 366 }[periode] * tous));
  while (debutPeriode(debut, periode, (k + 1) * tous) <= jour) k++;
  return k;
}

export type EtatCreneau = 'fait' | 'courant' | 'retard' | 'avenir';
export interface Creneau { i: number; debut: Jour; fin: Jour; ref: string | null; etat: EtatCreneau }

/** Les places des livres. Objectif en livres : chacune a sa période. En pages ou en minutes : aucune échéance. */
export function creneaux(p: ProjetLecture, fini: (ref: string) => boolean, auj: Jour): Creneau[] {
  const { nombre, unite, periode, tous } = objectifDe(p);
  if (unite !== 'livres') {
    let suivant = true;
    return p.livres.map((ref, i) => {
      let etat: EtatCreneau = ref && fini(ref) ? 'fait' : 'avenir';
      if (etat !== 'fait' && suivant) { suivant = false; if (auj >= p.debut) etat = 'courant'; }
      return { i, debut: p.debut, fin: SANS_FIN, ref, etat };
    });
  }
  return p.livres.map((ref, i) => {
    const k = Math.floor(i / Math.max(1, nombre));
    const debut = debutPeriode(p.debut, periode, k * tous), fin = ajouterJours(debutPeriode(p.debut, periode, (k + 1) * tous), -1);
    const etat: EtatCreneau = ref && fini(ref) ? 'fait' : auj > fin ? 'retard' : auj >= debut ? 'courant' : 'avenir';
    return { i, debut, fin, ref, etat };
  });
}

export const SANS_FIN: Jour = '9999-12-31';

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
