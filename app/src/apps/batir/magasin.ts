// Ce que « Bâtir » lit et écrit (spec §36) : des fiches `batir:`. Aucun temps au rapport.
import type { Jour } from '@core/types.ts';
import { nouvelId } from '@core/ids.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { ecrireFiche, fiches, lireFiche, PREFIXES, supprimerFiche } from '../commun/donnees.ts';
import type { Date_, Geste, Moment, Profil, Promesse, Reponse } from './modele.ts';
import { pierres as calculer } from './logique.ts';

const P = PREFIXES.batir;
const PROFIL = `${P}profil`, GESTE = `${P}geste:`, QUESTION = `${P}question:`, PROMESSE = `${P}promesse:`, MOMENT = `${P}moment:`, DATE = `${P}date:`;
const valeurs = <T>(p: string): T[] => fiches<T>(p).map((f) => f.valeur);

export const prenom = (): string => lireFiche<Profil>(PROFIL)?.prenom ?? '';
export const ecrirePrenom = (v: string): void => ecrireFiche<Profil>(PROFIL, { prenom: v.trim() });

export const gestes = (): Geste[] => valeurs<Geste>(GESTE);
export function poserGeste(texte: string, jour: Jour = aujourdhui()): string {
  const id = nouvelId();
  ecrireFiche<Geste>(GESTE + id, { id, jour, texte: texte.trim() });
  return id;
}
export const ecrireGeste = (g: Geste): void => ecrireFiche(GESTE + g.id, g);
export const retirerGeste = (id: string): void => supprimerFiche(GESTE + id);

export const reponses = (): Reponse[] => valeurs<Reponse>(QUESTION);
export const reponse = (n: number): Reponse => lireFiche<Reponse>(QUESTION + n) ?? { n, entendu: '', moi: '', posee: [] };
/** Une carte sans rien (ni note, ni date) n'est pas gardée. */
function ecrireReponse(r: Reponse): void {
  if (!r.entendu && !r.moi && !r.posee.length) supprimerFiche(QUESTION + r.n);
  else ecrireFiche(QUESTION + r.n, r);
}
export function noterReponse(n: number, champs: Partial<Pick<Reponse, 'entendu' | 'moi'>>): void {
  const r = reponse(n);
  ecrireReponse({ ...r, ...champs });
}
export function marquerPosee(n: number): void {
  const r = reponse(n), jour = aujourdhui();
  if (!r.posee.includes(jour)) ecrireReponse({ ...r, posee: [...r.posee, jour] });
}
export function annulerPosee(n: number): void {
  const r = reponse(n), jour = aujourdhui();
  ecrireReponse({ ...r, posee: r.posee.filter((j) => j !== jour) });
}
export const effacerReponse = (n: number): void => supprimerFiche(QUESTION + n);

export const promesses = (): Promesse[] => valeurs<Promesse>(PROMESSE);
export const ecrirePromesse = (p: Promesse): void => ecrireFiche(PROMESSE + p.id, p);
export function ajouterPromesse(texte: string, jour?: Jour): string {
  const id = nouvelId();
  ecrirePromesse({ id, texte: texte.trim(), cree: aujourdhui(), jour: jour || undefined, reports: 0 });
  return id;
}
export const retirerPromesse = (id: string): void => supprimerFiche(PROMESSE + id);
const promesse = (id: string) => lireFiche<Promesse>(PROMESSE + id);
export function tenir(id: string): void { const p = promesse(id); if (p) ecrirePromesse({ ...p, tenue: aujourdhui() }); }
export function rouvrir(id: string): void { const p = promesse(id); if (p) ecrirePromesse({ ...p, tenue: undefined }); }
export function reporter(id: string, jour: Jour): void { const p = promesse(id); if (p && jour) ecrirePromesse({ ...p, jour, reports: p.reports + 1 }); }

export const moments = (): Moment[] => valeurs<Moment>(MOMENT);
export const ecrireMoment = (m: Moment): void => ecrireFiche(MOMENT + m.id, m);
export const retirerMoment = (id: string): void => supprimerFiche(MOMENT + id);
const moment = (id: string) => lireFiche<Moment>(MOMENT + id);
export function vivre(id: string): void {
  const m = moment(id), auj = aujourdhui();
  if (m) ecrireMoment({ ...m, vecu: true, jour: m.jour && m.jour <= auj ? m.jour : auj });
}
export function noterAppris(id: string, appris: string): void { const m = moment(id); if (m) ecrireMoment({ ...m, appris: appris.trim() }); }

export const dates = (): Date_[] => valeurs<Date_>(DATE);
export const ecrireDate = (d: Date_): void => ecrireFiche(DATE + d.id, d);
export const retirerDate = (id: string): void => supprimerFiche(DATE + id);

export const pierres = () => calculer({ gestes: gestes(), promesses: promesses(), reponses: reponses(), moments: moments() });

/** Retire tout ce que Bâtir garde, prénom compris. */
export function toutEffacer(): void { for (const f of fiches(P)) supprimerFiche(f.etiquette); }
