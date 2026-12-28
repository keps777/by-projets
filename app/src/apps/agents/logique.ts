// Logique pure d'« Agents IA » (spec §44) : lire une veille collée, préparer NotebookLM, l'état de chaque agent, les reprises de Appius.
import { ajouterJours, ecartJours } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import type { Suivie } from './applis.ts';
import type { Agent, Edition, Point } from './modele.ts';

const sansAccents = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** « En clair : … » → ['clair', '…'] ; rend null pour une ligne ordinaire. */
type Champ = 'clair' | 'implique' | 'source';
function champ(ligne: string): [Champ, string] | null {
  const m = /^[\s>*-]*\**\s*([^:]{2,40}?)\s*\**\s*:\s*(.*)$/.exec(ligne);
  if (!m) return null;
  const cle = sansAccents(m[1]).replace(/\*/g, '').trim();
  const reste = m[2].replace(/^\**\s*/, '').trim();
  if (/^(en clair|ce que ca veut dire|ca veut dire|explication)$/.test(cle)) return ['clair', reste];
  if (/^(ce que ca implique|ca implique|implication|implications|pour moi|et pour toi|ce que ca change)$/.test(cle)) return ['implique', reste];
  if (/^(source|sources|lien)$/.test(cle)) return ['source', reste];
  return null;
}
const titreDe = (ligne: string): string | null => {
  const m = /^\s*(?:#{1,4}\s+|\d+[.)]\s+|\*\*(?=.+\*\*\s*$))(.+?)\s*\**\s*$/.exec(ligne);
  return m ? m[1].replace(/\*\*/g, '').trim() : null;
};
const ajouter = (a: string, b: string) => (a ? `${a} ${b}` : b);

/** L'en-tête facultatif « [IAlpha · 31 déc. 2026] » ou « Agent : IAlpha ». */
export function enTete(texte: string): string | null {
  const l = texte.trim().split('\n')[0] ?? '';
  const m = /^\s*\[([^\]·|]+)/.exec(l) ?? /^\s*agent\s*:\s*([^·|\n]+)/i.exec(l);
  return m ? m[1].trim() : null;
}

/** Une veille collée devient des points. Sans titre, tout le texte devient un seul point. */
export function lireVeille(texte: string): Point[] {
  const lignes = texte.replace(/\r/g, '').split('\n');
  if (enTete(texte)) lignes.shift();
  const points: Point[] = [];
  let cur: Point | null = null, dernier: Champ = 'clair', rubrique = '';
  const neuf = (titre: string): Point => ({ titre, clair: '', implique: '', source: '', ...(rubrique ? { rubrique } : {}) });
  for (const brute of lignes) {
    const ligne = brute.trim();
    if (!ligne) continue;
    const sec = /^#\s+(.+)$/.exec(ligne);
    if (sec) { rubrique = sec[1].replace(/\*\*/g, '').trim(); cur = null; continue; }
    const t = titreDe(ligne);
    if (t && !champ(ligne)) { cur = neuf(t); points.push(cur); dernier = 'clair'; continue; }
    if (!cur) { cur = neuf(''); points.push(cur); }
    const c = champ(ligne);
    if (c) { dernier = c[0]; cur[c[0]] = ajouter(cur[c[0]], c[1]); continue; }
    const url = /^(https?:\/\/\S+)$/.exec(ligne);
    if (url && !cur.source) { cur.source = url[1]; continue; }
    cur[dernier] = ajouter(cur[dernier], ligne.replace(/^[-*•]\s+/, ''));
  }
  return points.filter((p) => p.titre || p.clair || p.implique).map((p, i) => ({ ...p, titre: p.titre || (i === 0 && points.length === 1 ? 'La veille' : `Point ${i + 1}`) }));
}

/** Les points rangés par section, dans l'ordre de la veille (une seule section sans nom s'il n'y en a pas). */
export function parSection(points: Point[]): { rubrique: string; points: { p: Point; rang: number }[] }[] {
  const res: { rubrique: string; points: { p: Point; rang: number }[] }[] = [];
  points.forEach((p, rang) => {
    const r = p.rubrique ?? '';
    const g = res.find((x) => x.rubrique === r) ?? (res.push({ rubrique: r, points: [] }), res[res.length - 1]);
    g.points.push({ p, rang });
  });
  return res;
}
/** Une idée de contenu se publie (vidéo ou LinkedIn) ; les autres points se lisent. */
export const estIdee = (p: Point): boolean => !!p.rubrique && /propos|id[ée]e|contenu/i.test(p.rubrique);

/** Une adresse web lisible (sans « https:// »). */
export const adresseCourte = (u: string): string => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
export const estAdresse = (u: string): boolean => /^https?:\/\/[^\s/]+\.[^\s]+$/.test(u.trim());

/** Les adresses à coller dans NotebookLM : celles de l'agent puis celles de la dernière veille, sans doublon. */
export function sourcesNotebook(agent: Pick<Agent, 'sources'>, edition: Edition | null): string[] {
  const toutes = [...agent.sources, ...(edition?.points.map((p) => p.source) ?? [])].map((s) => s.trim()).filter(estAdresse);
  return [...new Set(toutes)];
}

/** La veille en texte, à coller comme source « Texte copié ». */
export function texteVeille(agent: Pick<Agent, 'nom' | 'theme'>, edition: Edition, date: string): string {
  const corps = edition.points.map((p, i) => [
    p.rubrique && p.rubrique !== edition.points[i - 1]?.rubrique ? `— ${p.rubrique} —\n` : '',
    `${i + 1}. ${p.titre}`,
    p.clair && `En clair : ${p.clair}`,
    p.implique && `Ce que ça implique : ${p.implique}`,
    p.source && `Source : ${p.source}`
  ].filter(Boolean).join('\n')).join('\n\n');
  return `Veille de ${agent.nom} sur ${agent.theme.toLowerCase()}, ${date}\n\n${corps}`;
}

export type Etat = 'jamais' | 'a-jour' | 'attendue' | 'en-retard';
/** Où en est l'agent : sa dernière veille comparée à son rythme. */
export function etatAgent(rythme: number, derniere: Jour | null, jour: Jour): { etat: Etat; jours: number | null } {
  if (!derniere) return { etat: 'jamais', jours: null };
  const jours = ecartJours(derniere, jour);
  if (jours < rythme) return { etat: 'a-jour', jours };
  return { etat: jours >= rythme * 2 ? 'en-retard' : 'attendue', jours };
}
export const prochaineVeille = (rythme: number, derniere: Jour | null, jour: Jour): Jour => (derniere ? ajouterJours(derniere, rythme) : jour);

export type Niveau = 'rappel' | 'reprise' | 'severe';
export interface Reprise { app: Suivie; nom: string; jours: number | null; niveau: Niveau; texte: string }

const joursMots = (n: number) => (n === 1 ? 'un jour' : `${n} jours`);
/** Ce que Appius dit pour une application laissée de côté ; null si elle est à jour. */
export function reprise(app: Suivie, nom: string, derniere: Jour | null, jour: Jour): Reprise | null {
  if (!derniere) return { app, nom, jours: null, niveau: 'rappel', texte: `${nom} n’a encore rien vu de toi. Tu l’as voulue : ouvre-la aujourd’hui. ${app.motif}` };
  const jours = ecartJours(derniere, jour);
  if (jours <= app.seuil) return null;
  const niveau: Niveau = jours > app.seuil * 4 ? 'severe' : jours > app.seuil * 2 ? 'reprise' : 'rappel';
  const debut = niveau === 'severe'
    ? `${joursMots(jours)} sans ${nom}. Ce n’est plus un oubli, c’est un abandon. Reviens aujourd’hui, pas lundi.`
    : niveau === 'reprise'
      ? `${joursMots(jours)} sans ${nom}. Tu as trouvé du temps pour le reste. Remets-la à sa place.`
      : `Rien dans ${nom} depuis ${joursMots(jours)}. Ne laisse pas filer.`;
  return { app, nom, jours, niveau, texte: `${debut} ${app.motif}` };
}

const POIDS: Record<Niveau, number> = { severe: 3, reprise: 2, rappel: 1 };
/** Toutes les reprises du jour, la plus grave d'abord ; les applications jamais ouvertes à la fin. */
export function reprises(apps: { app: Suivie; nom: string; derniere: Jour | null }[], jour: Jour): Reprise[] {
  return apps.map((a) => reprise(a.app, a.nom, a.derniere, jour)).filter((r): r is Reprise => !!r)
    .sort((a, b) => (a.jours === null ? 1 : 0) - (b.jours === null ? 1 : 0) || POIDS[b.niveau] - POIDS[a.niveau] || (b.jours ?? 0) / b.app.seuil - (a.jours ?? 0) / a.app.seuil);
}

/** Le message de Appius, à copier dans NotebookLM ou à garder. */
export function messageNathan(liste: Reprise[]): string {
  if (!liste.length) return 'Appius : rien à te reprocher aujourd’hui. Continue, et reste humble.';
  return ['Appius, à Luther :', '', ...liste.map((r) => `• ${r.texte} « ${r.app.verset} » (${r.app.ref})`)].join('\n');
}
