// Calculs purs des Actions (spec §33) : pas, prochaine action, compte à rebours, calendrier, parcours.
import { ajouterJours, ecartJours, joursDuMois, jourSemaine, premierDuMois } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { MOI, type Action, type Campagne, type Compteur, type Direct, type Nombres } from './modele.ts';

export const PAS = ['Prier', 'Préparer', 'Inviter', 'Agir', 'Suivre'] as const;

export const terminee = (a: Action): boolean => a.direct.fin !== null || a.rapport !== null;
export const enDirect = (a: Action): boolean => a.direct.debut !== null && !terminee(a);
export const prets = (a: Action): number => a.liste.filter((x) => x.fait).length;
export const aFaire = (a: Action) => a.liste.filter((x) => !x.fait);
export const permissionManque = (a: Action): boolean => a.liste.some((x) => x.permission && !x.fait);

export const pasFaits = (a: Action): boolean[] => [
  a.priere !== null, a.liste.length > 0 && prets(a) === a.liste.length, a.invitationsFaites, terminee(a), a.rapport !== null && a.suivi !== null
];
/** Le pas où l'on en est (5 = tout est fait). Une action terminée ne renvoie plus en arrière. */
export function pasCourant(a: Action): number {
  const f = pasFaits(a);
  if (terminee(a)) return f[4] ? 5 : 4;
  if (enDirect(a)) return 3;
  const i = f.indexOf(false);
  return i < 0 ? 5 : i;
}

const ordre = (a: Action, b: Action) => (a.jour === b.jour ? a.debut - b.debut : a.jour < b.jour ? -1 : 1);
export const trier = (l: Action[]): Action[] => [...l].sort(ordre);

/** Celle en direct, sinon la première à venir et pas encore terminée. */
export function prochaine(l: Action[], jour: Jour): Action | null {
  return trier(l).find(enDirect) ?? trier(l).find((a) => !terminee(a) && a.jour >= jour) ?? null;
}
/** Actions passées qui attendent un rapport ou un suivi, les plus récentes d'abord. */
export function aConclure(l: Action[], jour: Jour): Action[] {
  return trier(l).reverse().filter((a) => !enDirect(a) && (terminee(a) ? !a.rapport || !a.suivi : a.jour < jour));
}

/** « 27 h avant de partir ». `reste` en millisecondes. */
export function compteARebours(reste: number): [string, string] {
  if (reste <= 0) return ['Go', 'c’est l’heure'];
  const min = Math.ceil(reste / 60_000);
  if (min < 60) return [`${min} min`, 'avant de partir'];
  const h = Math.floor(min / 60);
  if (h < 48) return [`${h} h`, 'avant de partir'];
  return [`${Math.floor(h / 24)} j`, 'avant de partir'];
}

export const heure = (m: number): string => `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`;
export const horaire = (a: Action): string => (a.fin > a.debut ? `${heure(a.debut)} à ${heure(a.fin)}` : heure(a.debut));
export const enMinutes = (t: string, defaut: number): number => {
  const m = /^(\d{1,2}):(\d{2})/.exec(t);
  return m ? Number(m[1]) * 60 + Number(m[2]) : defaut;
};
export const enHeure = (m: number): string => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

const format = (j: Jour, o: Intl.DateTimeFormatOptions): string => new Intl.DateTimeFormat('fr-CA', { timeZone: 'UTC', ...o }).format(new Date(`${j}T12:00:00Z`));
export const majuscule = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
export const jourLong = (j: Jour): string => format(j, { weekday: 'long', day: 'numeric', month: 'long' });
export const jourCourt = (j: Jour): string => format(j, { day: 'numeric', month: 'short' });
export const jourSemaineCourt = (j: Jour): string => format(j, { weekday: 'short' });
export const moisLong = (m: string): string => majuscule(format(`${m}-01`, { month: 'long', year: 'numeric' }));

/** « Demain · mercredi 23 ». */
export function quandEstCe(jour: Jour, aujourdhui: Jour): string {
  const e = ecartJours(aujourdhui, jour);
  const sem = format(jour, { weekday: 'long' }), n = Number(jour.slice(8));
  if (e === 0) return `Aujourd’hui · ${sem} ${n}`;
  if (e === 1) return `Demain · ${sem} ${n}`;
  return majuscule(jourLong(jour));
}

export const samediProchain = (j: Jour): Jour => ajouterJours(j, ((5 - jourSemaine(j) + 7) % 7) || 7);

/** Les cases d'un mois, lundi en tête ; `null` avant le premier jour. */
export function casesDuMois(mois: string): (Jour | null)[] {
  const premier = premierDuMois(mois);
  return [...Array<null>(jourSemaine(premier)).fill(null), ...Array.from({ length: joursDuMois(mois) }, (_, i) => ajouterJours(premier, i))];
}

export const nombresDe = (a: Action): Nombres => ({ conversations: a.direct.conversations, decisions: a.direct.decisions, contacts: a.direct.contacts });
export const additionner = (l: Action[]): Nombres => l.reduce((t, a) => ({
  conversations: t.conversations + a.direct.conversations, decisions: t.decisions + a.direct.decisions, contacts: t.contacts + a.direct.contacts
}), { conversations: 0, decisions: 0, contacts: 0 });

export function parcours(l: Action[], annee: string): { mois: number[]; total: number; nombres: Nombres } {
  const faites = l.filter((a) => terminee(a) && a.jour.startsWith(annee));
  const mois = Array<number>(12).fill(0);
  for (const a of faites) mois[Number(a.jour.slice(5, 7)) - 1]++;
  return { mois, total: faites.length, nombres: additionner(faites) };
}

export const compter = (d: Direct, c: Compteur): Direct => ({ ...d, [c]: d[c] + 1, dernier: [...d.dernier, c].slice(-50) });
export function annuler(d: Direct): Direct {
  const c = d.dernier.at(-1);
  return c ? { ...d, [c]: Math.max(0, d[c] - 1), dernier: d.dernier.slice(0, -1) } : d;
}
export function duree(ms: number): string {
  const min = Math.max(0, Math.floor(ms / 60_000));
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`;
}
/** Durée proposée au rapport : celle du direct ; oublié ouvert (plus de 12 h) ou jamais lancé, l'horaire prévu. */
export function minutesProposees(a: Action, maintenant: number): number {
  const prevu = Math.max(0, a.fin - a.debut);
  if (a.direct.debut === null) return prevu;
  const min = Math.round(((a.direct.fin ?? maintenant) - a.direct.debut) / 60_000);
  return min > 720 ? prevu : Math.max(0, min);
}

export interface Resume { c: Campagne; actions: Action[]; faites: number; prochaine: Action | null; etat: string }
export function resume(c: Campagne, toutes: Action[], jour: Jour): Resume {
  const actions = trier(toutes.filter((a) => a.campagne === c.id));
  const faites = actions.filter(terminee).length;
  const suivante = prochaine(actions, jour);
  const finie = !suivante && (c.fin ? c.fin < jour : actions.length > 0 && faites === actions.length);
  const etat = finie ? 'Terminée' : suivante ? (faites ? 'En cours' : 'En préparation') : c.debut && c.debut > jour ? 'À venir' : 'Sans action prévue';
  return { c, actions, faites, prochaine: suivante, etat };
}
/** La campagne mise en avant d'abord : celle dont la prochaine action est la plus proche, les terminées à la fin. */
export function classer(l: Resume[]): Resume[] {
  const cle = (r: Resume) => (r.etat === 'Terminée' ? '9' : r.prochaine ? '1' + r.prochaine.jour : '5' + (r.c.debut ?? ''));
  return [...l].sort((a, b) => cle(a).localeCompare(cle(b)));
}
/** Un carré par jour d'une campagne datée (366 au plus) : vrai si une action y a été faite. */
export function joursDeCampagne(r: Resume): boolean[] | null {
  const { debut, fin } = r.c;
  if (!debut || !fin || fin < debut) return null;
  const faits = new Set(r.actions.filter(terminee).map((a) => a.jour));
  return Array.from({ length: Math.min(366, ecartJours(debut, fin) + 1) }, (_, i) => faits.has(ajouterJours(debut, i)));
}

/** Texte à envoyer à une personne à la fois. */
export function invitation(a: Action): string {
  const ou = a.lieu ? `, ${a.lieu}` : '';
  return `${a.nom} : ${jourLong(a.jour)} à ${heure(a.debut)}${ou}. Tu viens avec moi ?`;
}

/** Les personnes d'une action, « Toi » en tête ; les équipiers supprimés disparaissent. */
export function equipe(a: Action, membres: { id: string; prenom: string }[]): { id: string; prenom: string; role: string }[] {
  const noms = new Map(membres.map((m) => [m.id, m.prenom]));
  return [{ id: MOI, prenom: 'Toi', role: a.monRole }, ...a.equipe.flatMap((e) => (noms.has(e.m) ? [{ id: e.m, prenom: noms.get(e.m)!, role: e.role }] : []))];
}
