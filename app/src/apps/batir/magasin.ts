// Ce que « Bâtir » lit et écrit (spec §36) : des fiches `batir:`. Aucun temps au rapport.
import type { Jour } from '@core/types.ts';
import { nouvelId } from '@core/ids.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { ecrireFiche, fiches, lireFiche, PREFIXES, supprimerFiche } from '../commun/donnees.ts';
import type { Date_, Geste, Genre, Moment, Pierre, Profil, Promesse, Reponse } from './modele.ts';
import type { Consigne, Defi, Priee } from './liens-modele.ts';
import { pierres as calculer, titreDe } from './logique.ts';

const P = PREFIXES.batir;
const AUTRES = `${P}p:`;
/** La première personne garde les fiches d'origine (`batir:…`) ; les suivantes ont `batir:p:<id>:…`. */
export const PREMIERE = 'un';
/** « Mes parents et Moi » : une seule entrée, à adresse fixe ; son lien ne vient d'aucune fiche. */
export const PARENTS = 'parents';
export const TITRE_PARENTS = 'Mes parents et Moi';
let courante = PREMIERE;
export const choisir = (id: string): void => { courante = id; };
/** L'adresse de la personne choisie (celle que son icône d'écran d'accueil ouvre). */
export const base = (): string => `/batir/p/${courante}`;
const racine = (id = courante) => (id === PREMIERE ? P : `${AUTRES}${id}:`);
export const cle = (suite: string): string => racine() + suite;
/** La clé d'une fiche d'une autre entrée que celle à l'écran. */
export const cleDe = (id: string, suite: string): string => racine(id) + suite;
/** Les fiches d'une personne (la première : tout ce qui n'est pas à une autre). */
const fichesDe = (id: string) => fiches(racine(id)).filter((f) => id !== PREMIERE || !f.etiquette.startsWith(AUTRES));
const valeurs = <T>(p: string): T[] => fiches<T>(p).map((f) => f.valeur);

const profil = () => lireFiche<Profil>(cle('profil'));
export const prenom = (): string => profil()?.prenom ?? '';
export const genre = (): Genre | undefined => (courante === PARENTS ? 'parents' : profil()?.genre);
/** Le titre de l'application de l'entrée choisie (et le nom de son icône). */
export const titre = (): string => (courante === PARENTS ? TITRE_PARENTS : titreDe(prenom()));
export const telephone = (): string => profil()?.tel ?? '';
export const ecrireProfil = (champs: Partial<Profil>): void => ecrireFiche<Profil>(cle('profil'), { prenom: '', ...profil(), ...champs });
export const ecrirePrenom = (v: string): void => ecrireProfil({ prenom: v.trim() });

export const gestes = (): Geste[] => valeurs<Geste>(cle('geste:'));
export function poserGeste(texte: string, jour: Jour = aujourdhui()): string {
  const id = nouvelId();
  ecrireFiche<Geste>(cle('geste:') + id, { id, jour, texte: texte.trim() });
  return id;
}
export const ecrireGeste = (g: Geste): void => ecrireFiche(cle('geste:') + g.id, g);
export const retirerGeste = (id: string): void => supprimerFiche(cle('geste:') + id);

export const reponses = (): Reponse[] => valeurs<Reponse>(cle('question:'));
export const reponse = (n: number): Reponse => lireFiche<Reponse>(cle('question:') + n) ?? { n, entendu: '', moi: '', posee: [] };
/** Une carte sans rien (ni note, ni date) n'est pas gardée. */
function ecrireReponse(r: Reponse): void {
  if (!r.entendu && !r.moi && !r.posee.length) supprimerFiche(cle('question:') + r.n);
  else ecrireFiche(cle('question:') + r.n, r);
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
export const effacerReponse = (n: number): void => supprimerFiche(cle('question:') + n);

export const promesses = (): Promesse[] => valeurs<Promesse>(cle('promesse:'));
export const ecrirePromesse = (p: Promesse): void => ecrireFiche(cle('promesse:') + p.id, p);
export function ajouterPromesse(texte: string, jour?: Jour): string {
  const id = nouvelId();
  ecrirePromesse({ id, texte: texte.trim(), cree: aujourdhui(), jour: jour || undefined, reports: 0 });
  return id;
}
export const retirerPromesse = (id: string): void => supprimerFiche(cle('promesse:') + id);
const promesse = (id: string) => lireFiche<Promesse>(cle('promesse:') + id);
export function tenir(id: string): void { const p = promesse(id); if (p) ecrirePromesse({ ...p, tenue: aujourdhui() }); }
export function rouvrir(id: string): void { const p = promesse(id); if (p) ecrirePromesse({ ...p, tenue: undefined }); }
export function reporter(id: string, jour: Jour): void { const p = promesse(id); if (p && jour) ecrirePromesse({ ...p, jour, reports: p.reports + 1 }); }

export const moments = (): Moment[] => valeurs<Moment>(cle('moment:'));
export const ecrireMoment = (m: Moment): void => ecrireFiche(cle('moment:') + m.id, m);
export const retirerMoment = (id: string): void => supprimerFiche(cle('moment:') + id);
const moment = (id: string) => lireFiche<Moment>(cle('moment:') + id);
export function vivre(id: string): void {
  const m = moment(id), auj = aujourdhui();
  if (m) ecrireMoment({ ...m, vecu: true, jour: m.jour && m.jour <= auj ? m.jour : auj });
}
export function noterAppris(id: string, appris: string): void { const m = moment(id); if (m) ecrireMoment({ ...m, appris: appris.trim() }); }

export const dates = (): Date_[] => valeurs<Date_>(cle('date:'));
export const ecrireDate = (d: Date_): void => ecrireFiche(cle('date:') + d.id, d);
export const retirerDate = (id: string): void => supprimerFiche(cle('date:') + id);

function pierresDuLien(): Pierre[] {
  return [
    ...valeurs<Priee>(cle('prie:')).map((p): Pierre => ({ genre: 'priere', id: p.jour, jour: p.jour, texte: p.texte })),
    ...valeurs<Consigne>(cle('consigne:')).flatMap((c): Pierre[] => (c.faite ? [{ genre: 'consigne', id: c.id, jour: c.faite, texte: c.texte }] : [])),
    ...valeurs<Defi>(cle('defi:')).flatMap((d): Pierre[] => (d.releve ? [{ genre: 'defi', id: d.id, jour: d.releve, texte: d.texte }] : []))
  ];
}
export const pierres = () => calculer({ gestes: gestes(), promesses: promesses(), reponses: reponses(), moments: moments(), autres: pierresDuLien() });

/** Retire la personne choisie et tout ce que Bâtir garde pour elle. */
export function toutEffacer(): void { for (const f of fichesDe(courante)) supprimerFiche(f.etiquette); }

export interface Personne { id: string; prenom: string; genre?: Genre }
const profilDe = (id: string) => lireFiche<Profil>(`${racine(id)}profil`);
/** Les personnes avec qui je bâtis : la première si elle a des fiches, puis les autres dans l'ordre d'ajout. */
export function personnes(): Personne[] {
  const autres = fiches(AUTRES).filter((f) => f.etiquette.endsWith(':profil')).map((f) => f.etiquette.slice(AUTRES.length, -':profil'.length));
  return [...(fichesDe(PREMIERE).length ? [PREMIERE] : []), ...autres].map((id) => ({ id, prenom: profilDe(id)?.prenom ?? '', genre: profilDe(id)?.genre }));
}
export function ajouterPersonne(nom: string, lien?: Genre): string {
  const id = nouvelId();
  ecrireFiche<Profil>(`${racine(id)}profil`, { prenom: nom.trim(), ...(lien ? { genre: lien } : {}) });
  return id;
}
/** Les pierres d'une personne, sans changer la personne choisie à l'écran. */
export function pierresDe(id: string) {
  const avant = courante;
  courante = id;
  try { return pierres(); } finally { courante = avant; }
}
