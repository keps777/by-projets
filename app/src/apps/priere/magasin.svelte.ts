// Ce que « Prier » lit et écrit (spec §22) : le chrono et le temps au point PA ; tout le reste en fiches.
import type { Jour } from '@core/types.ts';
import { nouvelId } from '@core/ids.ts';
import { LIVRES } from '@core/bible.ts';
import { chronos } from '../../data/chronos.svelte.ts';
import { aujourdhui, maintenantLocal } from '../../data/temps.svelte.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { toasts } from '../../ui/toast.svelte.ts';
import { ecrireFiche, enregistrerTemps, fiches, lireFiche, pointParCode, supprimerFiche, tempsParJour } from '../commun/donnees.ts';
import { poserLigne } from './logique.ts';
import { basculer } from './bulletins.ts';
import { REGLAGES, type Bulletin, type Ligne, type Personne, type Projet, type Reglages, type Seance, type Sujet, type Themes } from './modele.ts';
import { listeThemes, type Theme } from './themes.ts';
import { retraitesDu } from './retraites-ll.svelte.ts';
import { compteRetraite } from './retraites.ts';

export const CODE = 'PA';

// ---- le chrono : la même session que celle du point « PA » dans l'onglet Jour de Luther Life
export const cleChrono = (): string => pointParCode(CODE)?.id ?? 'priere:pa';
export const etatChrono = () => chronos.etat(cleChrono());
export const secondesChrono = () => chronos.secondes(cleChrono());
export const commencerChrono = (): void => chronos.demarrer(cleChrono());
export const arreterChrono = (): void => chronos.arreter(cleChrono());
export const abandonnerChrono = (): void => chronos.oublier(cleChrono());
/** Reprend après un arrêt, sans compter la pause. */
export function reprendreChrono(): void {
  const cle = cleChrono(), s = chronos.sessions[cle];
  if (!s || s.fin == null) return;
  const deja = s.fin - s.debut;
  chronos.oublier(cle);
  chronos.demarrer(cle, Date.now() - deja, s.jour);
}
/** Le jour auquel rattacher ce qui se prie maintenant : celui du début du chrono, sinon aujourd'hui. */
export const jourPriere = (): Jour => chronos.sessions[cleChrono()]?.jour ?? aujourdhui();
export const jourChrono = (): Jour | null => chronos.sessions[cleChrono()]?.jour ?? null;

/** Note le temps au point PA ; rend l'identifiant de la saisie (pour pouvoir la retirer), ou null. */
export function noterTemps(jour: Jour, secondes: number): string | null {
  // Un temps assez long compte aussi pour une retraite du jour (spec §22).
  const r = retraitesDu(jour);
  const sid = enregistrerTemps(CODE, jour, secondes, r && compteRetraite(secondes, r.minutes) ? [{ cle: r.cle, type: 'fois', num: 1 }] : []);
  if (!sid) toasts.dire('Temps non noté : relie le point « PA » à un projet dans les Réglages.', 5000);
  return sid;
}

export const parJour = () => tempsParJour(CODE);

// ---- les fiches
const SUJET = 'priere:sujet:', PERSONNE = 'priere:personne:', PSAUME = 'priere:psaume:', SEANCE = 'priere:seance:', PROJET = 'priere:projet:', CHOIX = 'priere:reglages';

const liste = <T>(prefixe: string): T[] => fiches<T>(prefixe).map((f) => f.valeur);

export const sujets = (): Sujet[] => liste<Sujet>(SUJET);
export const ecrireSujet = (s: Sujet): void => ecrireFiche(SUJET + s.id, s);
export const retirerSujet = (id: string): void => supprimerFiche(SUJET + id);
export function ajouterSujet(texte: string, plus: Partial<Sujet> = {}): Sujet | null {
  const t = texte.trim();
  if (!t) return null;
  const s: Sujet = { id: nouvelId(), texte: t, cree: aujourdhui(), porte: [], ...plus };
  ecrireSujet(s);
  return s;
}

export const personnes = (): Personne[] => liste<Personne>(PERSONNE);
export const ecrirePersonne = (p: Personne): void => ecrireFiche(PERSONNE + p.id, p);
export const retirerPersonne = (id: string): void => supprimerFiche(PERSONNE + id);
export function ajouterPersonne(nom: string, cercle = 'Autres', pour = ''): Personne | null {
  const n = nom.trim();
  if (!n) return null;
  const p: Personne = { id: nouvelId(), nom: n, cercle, pour: pour.trim(), porte: [] };
  ecrirePersonne(p);
  return p;
}

// ---- les thèmes de prière
const THEMES = 'priere:themes';
export function choixThemes(): Themes {
  const t = lireFiche<Partial<Themes>>(THEMES);
  return { ajoutes: t?.ajoutes ?? [], retires: t?.retires ?? [] };
}
export const ecrireThemes = (t: Themes): void => ecrireFiche(THEMES, t);
export const themes = (): Theme[] => listeThemes(choixThemes());

// ---- les bulletins de prière
const BULLETIN = 'priere:bulletin:';
export const bulletins = (): Bulletin[] => liste<Bulletin>(BULLETIN);
export const ecrireBulletin = (b: Bulletin): void => ecrireFiche(BULLETIN + b.id, b);
export const retirerBulletin = (id: string): void => supprimerFiche(BULLETIN + id);
export function ajouterBulletin(titre: string, textes: readonly string[], theme?: string): Bulletin | null {
  if (!textes.length) return null;
  const b: Bulletin = { id: nouvelId(), titre: titre.trim() || 'Mon bulletin', cree: aujourdhui(), sujets: textes.map((texte) => ({ id: nouvelId(), texte })), faits: {}, ...(theme ? { theme } : {}) };
  ecrireBulletin(b);
  return b;
}
/** « J'ai prié » sur un point ; rend vrai s'il est maintenant coché. */
export function cocher(id: string, sujet: string, jour: Jour): boolean {
  const b = bulletins().find((x) => x.id === id);
  if (!b) return false;
  const apres = basculer(b, sujet, jour);
  ecrireBulletin(apres);
  return !!apres.faits[jour]?.includes(sujet);
}

/** Le temps par jour, le chrono en cours compris. */
export function parJourVif(base: Map<Jour, number> = parJour()): Map<Jour, number> {
  const jour = jourChrono();
  return jour ? new Map(base).set(jour, (base.get(jour) ?? 0) + secondesChrono()) : base;
}

// ---- les grâces (le psaume du jour)
interface Psaume { lignes: Ligne[] }

export const lignesDu = (jour: Jour): Ligne[] => lireFiche<Psaume>(PSAUME + jour)?.lignes ?? [];
const ecrireLignes = (jour: Jour, lignes: Ligne[]) => ecrireFiche<Psaume>(PSAUME + jour, { lignes });
export function ajouterLigne(texte: string, cle = `libre.${nouvelId()}`, jour: Jour = jourPriere()): void {
  if (texte) ecrireLignes(jour, poserLigne(lignesDu(jour), { cle, texte, heure: Math.floor(maintenantLocal().minutes) }));
}
export const corrigerLigne = (jour: Jour, cle: string, texte: string): void => ecrireLignes(jour, lignesDu(jour).map((l) => (l.cle === cle ? { ...l, texte } : l)));
export const retirerLigne = (cle: string, jour: Jour = jourPriere()): void => ecrireLignes(jour, lignesDu(jour).filter((l) => l.cle !== cle));
/** Les jours qui ont des grâces, du plus récent au plus ancien. */
export const psaumes = (): { jour: Jour; lignes: Ligne[] }[] =>
  fiches<Psaume>(PSAUME).map((f) => ({ jour: f.etiquette.slice(PSAUME.length), lignes: f.valeur.lignes })).filter((p) => p.lignes.length).sort((a, b) => b.jour.localeCompare(a.jour));

// ---- temps terminés, projets, réglages
export const seances = (): Seance[] => liste<Seance>(SEANCE);
export const ecrireSeance = (s: Seance): void => ecrireFiche(SEANCE + s.id, s);
/** Retire un temps noté par erreur : la fiche, et le temps au point PA. */
export function retirerSeance(s: Seance): void {
  if (s.saisie) {
    magasin.supprimer('saisie_valeurs', magasin.lignes.saisie_valeurs.filter((v) => v.saisie_id === s.saisie).map((v) => v.id));
    magasin.supprimer('saisies', s.saisie);
  }
  supprimerFiche(SEANCE + s.id);
}

export const projets = (): Projet[] => liste<Projet>(PROJET);
export const ecrireProjet = (p: Projet): void => ecrireFiche(PROJET + p.id, p);
export const retirerProjet = (id: string): void => supprimerFiche(PROJET + id);

export function reglages(): Reglages {
  const r = lireFiche<Partial<Reglages>>(CHOIX);
  return { ...REGLAGES, ...r, durees: { ...REGLAGES.durees, ...r?.durees } };
}
export const ecrireReglages = (r: Reglages): void => ecrireFiche(CHOIX, r);

// ---- la méditation RDQD du jour ou de la veille (lecture seule)
interface Rencontre { jour: Jour; debut: number | null; blocs: { l: number; c: number; de: number; nom?: string; points: { cle: boolean; t: string }[] }[] }

export function meditation(depuis: Jour): { ref: string; texte: string } | null {
  const r = liste<Rencontre>('rdqd:r:').filter((x) => x.jour >= depuis).sort((a, b) => a.jour.localeCompare(b.jour) || (a.debut ?? 0) - (b.debut ?? 0)).at(-1);
  const tous = (r?.blocs ?? []).flatMap((b) => (b.points ?? []).filter((p) => p.t?.trim()).map((p) => ({ b, p })));
  const choisi = tous.find((x) => x.p.cle) ?? tous[0];
  if (!choisi) return null;
  const { b, p } = choisi;
  return { ref: `${b.nom ?? LIVRES[b.l]?.nom ?? ''} ${b.c}${b.de ? `:${b.de}` : ''}`.trim(), texte: p.t.trim() };
}
