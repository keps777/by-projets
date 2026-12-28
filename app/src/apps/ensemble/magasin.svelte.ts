// Ce que « Ensemble » lit et écrit (spec §40) : des fiches `ensemble:`, et le temps au point PWO.
import type { Jour } from '@core/types.ts';
import { idSaisieValeur, nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { aujourdhui, maintenantLocal } from '../../data/temps.svelte.ts';
import { toasts } from '../../ui/toast.svelte.ts';
import { PREFIXES, ecrireFiche, enregistrerTemps, fiches, lireFiche, supprimerFiche } from '../commun/donnees.ts';
import { marquer } from './projets.ts';
import { atteints, MINIMUM, secondes, type Direct } from './tours.ts';
import { REGLAGES, type Page, type Personne, type Projet, type Reglages, type Seance, type Sujet } from './modele.ts';

export const CODE = 'PWO';
const E = PREFIXES.ensemble;
const PERSONNE = `${E}personne:`, SUJET = `${E}sujet:`, SEANCE = `${E}seance:`, PAGE = `${E}page:`, PROJET = `${E}projet:`, CHOIX = `${E}reglages`;
const tout = <T>(prefixe: string): T[] => fiches<T>(prefixe).map((f) => f.valeur);

// ---- personnes
export const personnes = (): Personne[] => tout<Personne>(PERSONNE);
export const ecrirePersonne = (p: Personne): void => ecrireFiche(PERSONNE + p.id, p);
export function ajouterPersonne(nom: string): Personne | null {
  const n = nom.trim();
  if (!n) return null;
  const p: Personne = { id: nouvelId(), nom: n, cree: aujourdhui(), promesses: [] };
  ecrirePersonne(p);
  return p;
}
/** La retire aussi des sujets et des projets ; ceux-ci restent. */
export function retirerPersonne(id: string): void {
  for (const s of sujets()) if (s.pour.includes(id)) ecrireSujet({ ...s, pour: s.pour.filter((x) => x !== id) });
  for (const p of projets()) if (p.avec.includes(id)) ecrireProjet({ ...p, avec: p.avec.filter((x) => x !== id) });
  supprimerFiche(PERSONNE + id);
}

// ---- sujets
export const sujets = (): Sujet[] => tout<Sujet>(SUJET);
export const ecrireSujet = (s: Sujet): void => ecrireFiche(SUJET + s.id, s);
export const retirerSujet = (id: string): void => supprimerFiche(SUJET + id);
export function ajouterSujet(texte: string, plus: Partial<Sujet> = {}): Sujet | null {
  const t = texte.trim();
  if (!t) return null;
  const s: Sujet = { id: nouvelId(), texte: t, pour: [], cree: aujourdhui(), prie: [], ...plus };
  ecrireSujet(s);
  return s;
}

// ---- cahier, projets, réglages
export const pages = (): Page[] => tout<Page>(PAGE);
export const ecrirePage = (p: Page): void => ecrireFiche(PAGE + p.id, p);
export const retirerPage = (id: string): void => supprimerFiche(PAGE + id);
export const nouvellePage = (p: Pick<Page, 'genre' | 'texte' | 'sujet'>): Page => ({ id: nouvelId(), jour: aujourdhui(), heure: Math.floor(maintenantLocal().minutes), ...p });

export const projets = (): Projet[] => tout<Projet>(PROJET);
export const ecrireProjet = (p: Projet): void => ecrireFiche(PROJET + p.id, p);
export const retirerProjet = (id: string): void => supprimerFiche(PROJET + id);

export const reglages = (): Reglages => ({ ...REGLAGES, ...lireFiche<Partial<Reglages>>(CHOIX) });
export const ecrireReglages = (r: Reglages): void => ecrireFiche(CHOIX, r);

// ---- séances et temps
export const seances = (): Seance[] => tout<Seance>(SEANCE);
export const seance = (id: string): Seance | null => lireFiche<Seance>(SEANCE + id);

/** Note au point PWO le temps d'une séance qui ne l'est pas encore. */
export function noterTemps(s: Seance): boolean {
  const deja = seance(s.id);
  if (deja?.saisie) return true;
  const saisie = enregistrerTemps(CODE, s.jour, s.secondes);
  if (!saisie) { toasts.dire('Temps non noté : relie le point « PWO » à un projet dans les Réglages.', 5000); return false; }
  ecrireFiche(SEANCE + s.id, { ...s, saisie });
  return true;
}

export function corrigerTemps(s: Seance, s2: number): void {
  if (s2 <= 0) return;
  if (s.saisie) magasin.ecrire('saisie_valeurs', { id: idSaisieValeur(s.saisie, 'temps'), saisie_id: s.saisie, cle: 'temps', valeur_num: s2, valeur_txt: null, detail: null });
  ecrireFiche(SEANCE + s.id, { ...s, secondes: s2 });
}

/** Retire une séance notée par erreur : la fiche, et son temps au point PWO. */
export function retirerSeance(s: Seance): void {
  if (s.saisie) {
    magasin.supprimer('saisie_valeurs', magasin.lignes.saisie_valeurs.filter((v) => v.saisie_id === s.saisie).map((v) => v.id));
    magasin.supprimer('saisies', s.saisie);
  }
  supprimerFiche(SEANCE + s.id);
}

/** « Amen » : une séance par prière (jamais deux), les sujets marqués, les projets avancés, le temps noté. Null : trop court. */
export function terminer(d: Direct, maintenant = Date.now()): Seance | null {
  const deja = seance(d.id);
  if (deja) return deja;
  const duree = secondes(d, maintenant);
  if (duree < MINIMUM) return null;
  const { sujets: pries, projets: avances } = atteints(d);
  const jour: Jour = d.jour;
  const s: Seance = { id: d.id, jour, debut: d.debut, secondes: duree, avec: d.avec, sujets: pries, projets: avances };
  ecrireFiche(SEANCE + s.id, s);
  for (const x of sujets()) if (pries.includes(x.id) && !x.prie.includes(jour)) ecrireSujet({ ...x, prie: [...x.prie, jour] });
  for (const p of projets()) if (p.type === 'jours' && avances.includes(p.id)) ecrireProjet(marquer(p, jour));
  noterTemps(s);
  return seance(s.id);
}
