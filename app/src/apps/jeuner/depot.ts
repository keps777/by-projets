// Lecture et écriture des jeûnes, fiches « jeuner:projet: » (spec §20, §26).
import { nouvelId } from '@core/ids.ts';
import type { Jour } from '@core/types.ts';
import { ecrireFiche, fiches, lireFiche, PREFIXES, supprimerFiche } from '../commun/donnees.ts';
import { maintenantLocal } from '../../data/temps.svelte.ts';
import { annulation } from './annulation.svelte.ts';
import { ajouterJours } from './dates.ts';
import { etapes, figer, plein, pris, refus, trier, type Pris } from './logique.ts';
import { completer, estNourriture, formeDe, type Forme, type Jeune, type Projet } from './modele.ts';

const P = `${PREFIXES.jeuner}projet:`;
const MEMOIRE = `${PREFIXES.jeuner}memoire`;

export const projets = (): Projet[] => fiches<Projet>(P).map((f) => completer(f.valeur));
export const projet = (id: string): Projet | null => projets().find((p) => p.id === id) ?? null;

/** Jours de nourriture vécus puis retirés : ils comptent encore dans les 3 sur 7. */
export const memoire = (): Jour[] => lireFiche<{ jours: Jour[] }>(MEMOIRE)?.jours ?? [];
export const dejaPris = (sauf: string[] = []): Pris => pris(projets(), memoire(), sauf);

const garder = (p: Projet) => ecrireFiche(P + p.id, p);
const jeune = (jour: Jour, etape: string): Jeune => ({ id: nouvelId(), jour, etape, rompu: null, prieres: [] });

function retenir(p: Projet, partis: Jeune[]): void {
  const limite = ajouterJours(maintenantLocal().jour, -7);
  const jours = partis.filter((j) => j.rompu && estNourriture(formeDe(p, j))).map((j) => j.jour);
  if (!jours.length) return;
  ecrireFiche(MEMOIRE, { jours: [...new Set([...memoire(), ...jours])].filter((j) => j >= limite) });
}

/** Remet la mémoire telle qu'elle était : annuler un retrait ne doit rien laisser derrière lui. */
function revenir(p: Projet, avant: Jour[]): void {
  garder(p);
  ecrireFiche(MEMOIRE, { jours: avant });
}

export interface Nouveau { intention: string; forme: Forme; quoi: string; avec: string; jours: Jour[] }

export function creerProjet(n: Nouveau): string {
  annulation.oublier();
  const noms = etapes(n.jours.length);
  const p: Projet = {
    id: nouvelId(), intention: n.intention.trim(), forme: n.forme, quoi: n.forme === 'autre' ? n.quoi.trim() : '', avec: n.avec.trim(),
    creeLe: maintenantLocal().jour, jeunes: n.jours.map((j, i) => jeune(j, noms[i])), demandes: [], exauce: null
  };
  garder(p);
  return p.id;
}

export function modifierProjet(id: string, champs: Partial<Omit<Projet, 'id' | 'jeunes'>>): void {
  const p = projet(id);
  if (!p) return;
  const { jour, minutes } = maintenantLocal();
  const jeunes = champs.forme && champs.forme !== p.forme ? figer(p.jeunes, p.forme, jour, minutes) : p.jeunes;
  if (champs.forme && champs.forme !== p.forme) annulation.oublier();
  garder({ ...p, ...champs, jeunes });
}

/** Ajoute un jour au chemin ; rend le refus (bornes) ou null. */
export function ajouterDate(id: string, jour: Jour, etape: string): string | null {
  const p = projet(id);
  if (!p) return null;
  const m = maintenantLocal();
  const non = plein(p) ?? refus(dejaPris(), [jour], m.jour, p.forme, m.minutes);
  if (!non) {
    annulation.oublier();
    garder({ ...p, jeunes: trier([...p.jeunes, jeune(jour, etape.trim() || 'Persévérer')]) });
  }
  return non;
}

/** Change le jour d'un jeûne non vécu ; rend le refus ou null. */
export function deplacerDate(id: string, jid: string, jour: Jour): string | null {
  const p = projet(id);
  const j = p?.jeunes.find((x) => x.id === jid);
  if (!p || !j || j.rompu || j.jour === jour) return null;
  const m = maintenantLocal();
  const non = refus(dejaPris([jid]), [jour], m.jour, p.forme, m.minutes);
  if (!non) {
    annulation.oublier();
    garder({ ...p, jeunes: trier(p.jeunes.map((x) => (x.id === jid ? { ...x, jour, prieres: [], pret: false, forme: undefined } : x))) });
  }
  return non;
}

function surJeune(pid: string, jid: string, f: (j: Jeune) => Jeune): void {
  const p = projet(pid);
  if (p) garder({ ...p, jeunes: p.jeunes.map((j) => (j.id === jid ? f(j) : j)) });
}

export const renommerEtape = (pid: string, jid: string, etape: string) => surJeune(pid, jid, (j) => ({ ...j, etape: etape.trim() || j.etape }));
export const noterPriere = (pid: string, jid: string, minutes: number) => surJeune(pid, jid, (j) => ({ ...j, prieres: [...j.prieres, Math.floor(minutes)] }));
export const preparer = (pid: string, jid: string) => surJeune(pid, jid, (j) => ({ ...j, pret: true }));

/** Marque un jour vécu (ou non), avec « Annuler ». */
export function marquerRompu(pid: string, jid: string, rompu: Jeune['rompu']): void {
  const avant = projet(pid)?.jeunes.find((j) => j.id === jid)?.rompu ?? null;
  surJeune(pid, jid, (j) => ({ ...j, rompu }));
  annulation.proposer(rompu ? 'Jour noté comme vécu' : 'Jour noté comme non vécu', () => surJeune(pid, jid, (j) => ({ ...j, rompu: avant })));
}

export function retirerDate(pid: string, jid: string): void {
  const p = projet(pid);
  const j = p?.jeunes.find((x) => x.id === jid);
  if (!p || !j) return;
  const avant = memoire();
  garder({ ...p, jeunes: p.jeunes.filter((x) => x.id !== jid) });
  retenir(p, [j]);
  annulation.proposer('Jour retiré', () => {
    const la = projet(pid);
    if (la) revenir({ ...la, jeunes: trier([...la.jeunes.filter((x) => x.id !== jid), j]) }, avant);
  });
}

export function supprimerProjet(id: string): void {
  const p = projet(id);
  if (!p) return;
  const avant = memoire();
  supprimerFiche(P + id);
  retenir(p, p.jeunes);
  annulation.proposer('Jeûne supprimé', () => revenir(p, avant));
}
