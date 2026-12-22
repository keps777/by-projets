// Lecture et écriture des fiches « jeuner: » (spec §20, §26).
import { nouvelId } from '@core/ids.ts';
import type { Jour } from '@core/types.ts';
import { ecrireFiche, fiches, PREFIXES, supprimerFiche } from '../commun/donnees.ts';
import { maintenantLocal } from '../../data/temps.svelte.ts';
import { etapes, refus, trier } from './logique.ts';
import type { Forme, Genre, Jeune, Mot, Projet } from './modele.ts';

const P = `${PREFIXES.jeuner}projet:`;
const M = `${PREFIXES.jeuner}mot:`;

export const projets = (): Projet[] => fiches<Projet>(P).map((f) => f.valeur);
export const projet = (id: string): Projet | null => projets().find((p) => p.id === id) ?? null;
export const mots = (): Mot[] => fiches<Mot>(M).map((f) => f.valeur).sort((a, b) => b.jour.localeCompare(a.jour) || b.minutes - a.minutes);

export const joursPris = (): Jour[] => projets().flatMap((p) => p.jeunes.map((j) => j.jour));

const garder = (p: Projet) => ecrireFiche(P + p.id, p);
const jeune = (jour: Jour, etape: string): Jeune => ({ id: nouvelId(), jour, etape, rompu: null, prieres: [] });

export function creerProjet(intention: string, forme: Forme, avec: string, jours: Jour[]): string {
  const noms = etapes(jours.length);
  const p: Projet = { id: nouvelId(), intention: intention.trim(), forme, avec: avec.trim(), creeLe: maintenantLocal().jour, jeunes: jours.map((j, i) => jeune(j, noms[i])), exauce: null };
  garder(p);
  return p.id;
}

export function modifierProjet(id: string, champs: Partial<Omit<Projet, 'id'>>): void {
  const p = projet(id);
  if (p) garder({ ...p, ...champs });
}

/** Ajoute un jour au chemin ; rend le refus (bornes) ou null. */
export function ajouterDate(id: string, jour: Jour, etape: string): string | null {
  const p = projet(id);
  if (!p) return null;
  const non = refus(joursPris(), [jour], maintenantLocal().jour);
  if (!non) garder({ ...p, jeunes: trier([...p.jeunes, jeune(jour, etape.trim() || 'Persévérer')]) });
  return non;
}

function surJeune(projetId: string, jeuneId: string, f: (j: Jeune) => Jeune | null): void {
  const p = projet(projetId);
  if (p) garder({ ...p, jeunes: p.jeunes.flatMap((j) => (j.id === jeuneId ? (f(j) ?? []) : j)) });
}

export const renommerEtape = (pid: string, jid: string, etape: string) => surJeune(pid, jid, (j) => ({ ...j, etape: etape.trim() || j.etape }));
export const retirerDate = (pid: string, jid: string) => surJeune(pid, jid, () => null);
export const marquerRompu = (pid: string, jid: string, rompu: Jeune['rompu']) => surJeune(pid, jid, (j) => ({ ...j, rompu }));
export const noterPriere = (pid: string, jid: string, minutes: number) => surJeune(pid, jid, (j) => ({ ...j, prieres: [...j.prieres, Math.floor(minutes)] }));

export const supprimerProjet = (id: string) => supprimerFiche(P + id);

export function ecrireMot(texte: string, genre: Genre, projetId: string | null, id?: string): void {
  const deja = id ? mots().find((m) => m.id === id) : undefined;
  const { jour, minutes } = maintenantLocal();
  const m: Mot = { id: deja?.id ?? nouvelId(), jour: deja?.jour ?? jour, minutes: deja?.minutes ?? Math.floor(minutes), genre, texte: texte.trim(), projetId };
  ecrireFiche(M + m.id, m);
}

export const supprimerMot = (id: string) => supprimerFiche(M + id);
