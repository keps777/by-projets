// La journée et le mois de l'accueil de la Bible (spec §38), en fonctions pures.
// Les projets sont les sous-projets de Luther Life du point BR ; la cible d'un mois est celle de Luther Life (§5).
import { cibleDuMois, fenetreDuMois } from '@core/progression.ts';
import type { Jour, Mois, PeriodeCible, TypeMetrique } from '@core/types.ts';
import { joursEcoules, pourcent, dureeCourte, type Niveau } from '../../commun/accueil/mois.ts';
import { avancement, somme } from '../../priere/objectifs.ts';
import { duree } from '../../priere/logique.ts';
import { valide, type Lecture } from './compteur.ts';
import { nbVersets } from './numerotation.ts';

export type Sorte = 'chapitres' | 'temps' | 'versets' | 'autre';
export interface Mesure {
  cle: string; type: TypeMetrique; unite: string; periode: PeriodeCible; /** null : sans objectif chiffré. */ cible: number | null;
  /** Fait l'avancement du sous-projet dans Luther Life. */ pilote: boolean; parJour: Map<Jour, number>;
}
export interface ProjetLecture { id: string; nom: string; debut: Jour; fin: Jour | null; mesures: Mesure[] }

export const sorteDe = (cle: string): Sorte => (cle === 'nombre:chapitres' ? 'chapitres' : cle === 'nombre:versets' ? 'versets' : cle === 'temps' || cle.startsWith('temps:') ? 'temps' : 'autre');

/** Les chapitres (ou versets) lus par jour dans l'application, relectures comprises. */
export function luParJour(journal: readonly Lecture[], quoi: 'chapitres' | 'versets' = 'chapitres'): Map<Jour, number> {
  const total = new Map<Jour, number>();
  for (const e of journal) {
    if (!e.j) continue;
    for (const x of e.ch) if (valide(x)) total.set(e.j, (total.get(e.j) ?? 0) + (quoi === 'chapitres' ? 1 : nbVersets(x[0], x[1])));
  }
  return total;
}

/** Rapport et application : le plus grand des deux pour chaque jour, jamais la somme. */
export function plusGrand(a: ReadonlyMap<Jour, number>, b: ReadonlyMap<Jour, number>): Map<Jour, number> {
  const t = new Map(a);
  for (const [j, n] of b) t.set(j, Math.max(t.get(j) ?? 0, n));
  return t;
}

export const actif = (p: ProjetLecture, jour: Jour): boolean => p.debut <= jour && (!p.fin || jour <= p.fin);

const nombre = (n: number) => (Math.round(n * 10) / 10).toLocaleString('fr-CA');
/** « 3 ch. », « 35 min », « 40 v. », « 2 fois », « 12 pages ». */
export function quantite(m: Pick<Mesure, 'cle' | 'type' | 'unite'>, n: number): string {
  const s = sorteDe(m.cle);
  if (s === 'temps') return duree(n);
  if (s === 'chapitres') return `${nombre(n)} ch.`;
  if (s === 'versets') return `${nombre(n)} v.`;
  if (m.type === 'fois') return `${nombre(n)} fois`;
  if (m.type === 'oui_non') return `${nombre(n)} jour${n > 1 ? 's' : ''}`;
  return `${nombre(n)} ${m.unite}`.trim();
}

export type ButDuJour = Mesure & { cible: number };
export interface Buts { chapitres: ButDuJour | null; temps: ButDuJour | null }

/** Les objectifs « par jour » de ce jour : le plus grand en chapitres, le plus grand en temps. */
export function butsDuJour(projets: readonly ProjetLecture[], jour: Jour): Buts {
  const tous = projets.filter((p) => actif(p, jour)).flatMap((p) => p.mesures).filter((m): m is ButDuJour => m.periode === 'jour' && !!m.cible);
  const grand = (s: Sorte) => tous.filter((m) => sorteDe(m.cle) === s).sort((a, b) => b.cible - a.cible)[0] ?? null;
  return { chapitres: grand('chapitres'), temps: grand('temps') };
}

const listeButs = (b: Buts): ButDuJour[] => [b.chapitres, b.temps].filter((x): x is ButDuJour => !!x);

export interface Journee {
  /** Le gros chiffre, et ce qui le suit (« chapitres sur 7 »). */ valeur: string; cible: string; pct: number | null;
  reste: string; sansBut: boolean; gauche: string; droite: string;
}

/** La grande carte : chapitres ou temps selon l'objectif du jour, l'autre mesure au pied, et la semaine. */
export function journee(chap: ReadonlyMap<Jour, number>, temps: ReadonlyMap<Jour, number>, buts: Buts, jour: Jour, lundi: Jour): Journee {
  const fait = (b: ButDuJour) => b.parJour.get(jour) ?? 0;
  const c = buts.chapitres ? fait(buts.chapitres) : chap.get(jour) ?? 0;
  const t = buts.temps ? fait(buts.temps) : temps.get(jour) ?? 0;
  const enTemps = !buts.chapitres && (!!buts.temps || (!c && t > 0));
  const but = enTemps ? buts.temps : buts.chapitres;
  const manque = listeButs(buts).filter((b) => fait(b) < b.cible).map((b) => quantite(b, b.cible - fait(b)));
  const chiffres = nombre(c), mot = c > 1 || (buts.chapitres?.cible ?? 0) > 1 ? 'chapitres' : 'chapitre';
  return {
    valeur: enTemps ? duree(t) : chiffres,
    cible: enTemps ? (but ? `sur ${duree(but.cible)}` : '') : `${mot}${but ? ` sur ${nombre(but.cible)}` : ''}`,
    pct: but ? Math.min(100, (100 * fait(but)) / but.cible) : null,
    reste: !listeButs(buts).length ? 'Pas d’objectif du jour' : manque.length ? `Reste ${manque.join(' et ')}` : '✓ Objectif atteint',
    sansBut: !listeButs(buts).length,
    gauche: enTemps ? `${nombre(c)} ch.` : `${duree(t)}${buts.temps ? ` sur ${duree(buts.temps.cible)}` : ' de lecture'}`,
    droite: `Semaine ${enTemps ? duree(somme(temps, lundi, jour)) : `${nombre(somme(chap, lundi, jour))} ch.`}`
  };
}

/** Les mesures d'un projet à montrer : celles qui ont un objectif ; sinon la pilote ou la première. */
export function montrees(p: ProjetLecture): Mesure[] {
  const avec = p.mesures.filter((m) => m.cible);
  const seule = p.mesures.find((m) => m.pilote) ?? p.mesures[0];
  return avec.length ? avec : seule ? [seule] : [];
}

const PERIODES = { semaine: 'Semaine', mois: 'Mois', total: 'Au total' };
/** Sous le nom d'un projet : où en est la période de son objectif. */
export function periodeDe(p: ProjetLecture, m: Mesure, jour: Jour): string {
  const fait = avancement({ periode: m.periode, cible: m.cible, debut: p.debut, fin: p.fin }, m.parJour, jour).fait;
  const q = (n: number) => quantite(m, n);
  if (m.periode === 'jour') {
    if (!m.cible) return 'Chaque jour, sans cible';
    return fait >= m.cible ? `✓ ${q(m.cible)} atteint` : `Reste ${q(m.cible - fait)} sur ${q(m.cible)}`;
  }
  const total = m.cible ? `${q(fait)} sur ${q(m.cible)}` : q(fait);
  return `${PERIODES[m.periode]} : ${total}${m.cible && fait >= m.cible ? ' ✓' : ''}`;
}

export interface CaseBible { niveau: Niveau; part: number | null; texte: string; chapitres: number; secondes: number }

export function caseBible(chap: ReadonlyMap<Jour, number>, temps: ReadonlyMap<Jour, number>, buts: Buts, jour: Jour): CaseBible {
  const chapitres = chap.get(jour) ?? 0, secondes = temps.get(jour) ?? 0;
  const parts = listeButs(buts).map((b) => Math.min(1, (b.parJour.get(jour) ?? 0) / b.cible));
  const part = parts.length ? parts.reduce((s, x) => s + x, 0) / parts.length : null;
  const lu = chapitres > 0 || secondes > 0;
  const niveau: Niveau = part === null ? (lu ? 'plein' : 'vide') : part >= 1 ? 'plein' : lu ? 'partiel' : 'vide';
  return { niveau, part, chapitres, secondes, texte: chapitres ? `${nombre(chapitres)} ch` : dureeCourte(secondes) };
}

/** Le total d'un mois : chapitres, temps, jours où quelque chose a été lu, sur les jours écoulés. */
export function bilanMoisBible(chap: ReadonlyMap<Jour, number>, temps: ReadonlyMap<Jour, number>, mois: Mois, auj: Jour) {
  const dedans = (m: ReadonlyMap<Jour, number>) => [...m].filter(([j, n]) => j.startsWith(mois) && j <= auj && n > 0);
  const c = dedans(chap), t = dedans(temps);
  const total = (l: [Jour, number][]) => l.reduce((s, [, n]) => s + n, 0);
  return { chapitres: total(c), secondes: total(t), jours: new Set([...c, ...t].map(([j]) => j)).size, sur: joursEcoules(mois, auj) };
}

export interface Part { mesure: Mesure; fait: number; /** null : pas de cible au mois. */ cible: number | null }

/** La complétude d'un projet sur un mois (moyenne de ses pilotes à cible) ; null s'il n'est pas de ce mois. */
export function completion(p: ProjetLecture, mois: Mois): { pct: number | null; parts: Part[] } | null {
  const f = fenetreDuMois(p, mois);
  if (!f) return null;
  const pilotes = p.mesures.filter((m) => m.pilote);
  const parts = (pilotes.length ? pilotes : montrees(p)).map((m) => {
    const brut = cibleDuMois({ type: m.type, cible: m.cible, periode: m.periode }, p, mois);
    return { mesure: m, fait: somme(m.parJour, f.debut, f.fin), cible: brut ? Math.round(brut) || 1 : null };
  });
  const pcts = parts.flatMap((x) => (x.cible ? [pourcent(x.fait, x.cible)] : []));
  return { parts, pct: pcts.length ? Math.floor(pcts.reduce((s, x) => s + x, 0) / pcts.length) : null };
}

export const detailMois = (parts: readonly Part[]): string =>
  parts.map((x) => (x.cible ? `${quantite(x.mesure, x.fait)} sur ${quantite(x.mesure, x.cible)}` : `${quantite(x.mesure, x.fait)} ce mois, sans cible`)).join(' · ') || 'Rien à compter';
