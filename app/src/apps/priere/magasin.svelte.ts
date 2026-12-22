// Ce que « Prier » lit et écrit (spec §22) : le chrono et le temps au point PA ; sujets, personnes et psaumes en fiches.
import type { Jour } from '@core/types.ts';
import { nouvelId } from '@core/ids.ts';
import { chronos } from '../../data/chronos.svelte.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { toasts } from '../../ui/toast.svelte.ts';
import { ecrireFiche, enregistrerTemps, fiches, lireFiche, pointParCode, supprimerFiche, tempsParJour } from '../commun/donnees.ts';
import { poserLigne, totaux, type Ligne, type Personne, type Sujet } from './logique.ts';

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

/** La dernière saisie faite ici, pour pouvoir l'annuler. */
let derniere: string | null = null;

export function noterTemps(jour: Jour, secondes: number): boolean {
  derniere = enregistrerTemps(CODE, jour, secondes);
  if (!derniere) toasts.dire('Temps non noté : relie le point « PA » à un projet dans les Réglages.', 5000);
  return !!derniere;
}

export function annulerDernierTemps(): boolean {
  const sid = derniere;
  if (!sid) return false;
  magasin.supprimer('saisie_valeurs', magasin.lignes.saisie_valeurs.filter((v) => v.saisie_id === sid).map((v) => v.id));
  magasin.supprimer('saisies', sid);
  derniere = null;
  return true;
}

export const mesTemps = () => totaux(tempsParJour(CODE), aujourdhui());

// ---- sujets et personnes
const SUJET = 'priere:sujet:', PERSONNE = 'priere:personne:', PSAUME = 'priere:psaume:';

export const sujets = (): Sujet[] => fiches<Sujet>(SUJET).map((f) => f.valeur);
export const ecrireSujet = (s: Sujet): void => ecrireFiche(SUJET + s.id, s);
export const retirerSujet = (id: string): void => supprimerFiche(SUJET + id);
export function ajouterSujet(texte: string): void {
  const t = texte.trim();
  if (t) ecrireSujet({ id: nouvelId(), texte: t, cree: aujourdhui(), porte: [] });
}

export const personnes = (): Personne[] => fiches<Personne>(PERSONNE).map((f) => f.valeur);
export const ecrirePersonne = (p: Personne): void => ecrireFiche(PERSONNE + p.id, p);
export const retirerPersonne = (id: string): void => supprimerFiche(PERSONNE + id);
export function ajouterPersonne(nom: string, cercle: string): void {
  const n = nom.trim();
  if (n) ecrirePersonne({ id: nouvelId(), nom: n, cercle, pour: '', porte: [] });
}

// ---- le psaume du jour
interface Psaume { lignes: Ligne[] }

export const lignesDu = (jour: Jour): Ligne[] => lireFiche<Psaume>(PSAUME + jour)?.lignes ?? [];
const ecrireLignes = (jour: Jour, lignes: Ligne[]) => ecrireFiche<Psaume>(PSAUME + jour, { lignes });
export const ajouterLigne = (ligne: Ligne, jour: Jour = jourPriere()): void => { if (ligne.texte) ecrireLignes(jour, poserLigne(lignesDu(jour), ligne)); };
export const retirerLigne = (cle: string, jour: Jour = jourPriere()): void => ecrireLignes(jour, lignesDu(jour).filter((l) => l.cle !== cle));
/** Les jours qui ont un psaume, du plus récent au plus ancien. */
export const psaumes = (): { jour: Jour; nombre: number }[] =>
  fiches<Psaume>(PSAUME).map((f) => ({ jour: f.etiquette.slice(PSAUME.length), nombre: f.valeur.lignes.length })).filter((p) => p.nombre).sort((a, b) => b.jour.localeCompare(a.jour));

/** Une clé de ligne neuve pour ce qui est écrit librement. */
export const cleLibre = (prefixe: string): string => `${prefixe}.${nouvelId()}`;
