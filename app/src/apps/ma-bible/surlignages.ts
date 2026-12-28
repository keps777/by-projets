// Le seul rangement des surlignages (Bible, RDQD et /bible) : une note `bible-surl:<livre>.<chapitre Darby>` (spec §38).
import type { Note } from '@core/lignes.ts';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { COULEURS_SURL } from '../../data/actions/bible.ts';
import { SURL } from '../../data/actions/livres.ts';
import { ajouterNote, modifierNote, supprimerNote, toutesLesNotes } from '../../data/actions/notes.ts';
import { ecrireFiche, lireFiche, PREFIXES } from '../commun/donnees.ts';
import { colorer, colorerMots, ecrire, fusionner, lire, noter, vide, type Etat, type Mot } from './noyau/marquage.ts';
import { versDarby, type Ref } from './noyau/numerotation.ts';

export const COULEURS = COULEURS_SURL.map((c) => ({ id: c.id as string, hex: c.hex as string }));
export const hexDe = (k: string | null): string | null => (k ? COULEURS.find((c) => c.id === k)?.hex ?? COULEURS[0].hex : null);
export const nomDeBase = (k: string): string => k.charAt(0).toUpperCase() + k.slice(1);

const COULEURS_FICHE = `${PREFIXES.mabible}couleurs`;
/** Les noms donnés aux couleurs (aucun au départ). */
export const nomsCouleurs = (): Record<string, string> => lireFiche<Record<string, string>>(COULEURS_FICHE) ?? {};
export const nomCouleur = (k: string, noms = nomsCouleurs()): string => noms[k]?.trim() || nomDeBase(k);
export const nommerCouleur = (k: string, nom: string): void => ecrireFiche(COULEURS_FICHE, { ...nomsCouleurs(), [k]: nom.trim().slice(0, 40) });

const etiquette = (l: number, c: number) => `${SURL}${l}.${c}`;
const notesDe = (l: number, c: number): Note[] => toutesLesNotes().filter((n) => n.source_label === etiquette(l, c)).sort((a, b) => a.updated_at.localeCompare(b.updated_at));
export const etatDe = (l: number, c: number): Etat => fusionner(notesDe(l, c).map((n) => lire(n.texte)));

/** Tous les chapitres qui portent quelque chose : « livre.chapitre » → état. */
export function etats(): Map<string, Etat> {
  const par = new Map<string, Note[]>();
  for (const n of toutesLesNotes()) {
    if (!n.source_label?.startsWith(SURL)) continue;
    const k = n.source_label.slice(SURL.length);
    par.set(k, [...(par.get(k) ?? []), n]);
  }
  return new Map([...par].map(([k, ns]) => [k, fusionner(ns.sort((a, b) => a.updated_at.localeCompare(b.updated_at)).map((n) => lire(n.texte)))]));
}

function ranger(l: number, c: number, etat: Etat): void {
  const [note, ...autres] = notesDe(l, c);
  const texte = ecrire(etat);
  for (const n of autres) supprimerNote(n.id);
  if (note) { if (texte === null) supprimerNote(note.id); else if (texte !== note.texte) modifierNote(note.id, texte); }
  // `horsLivre` : un surlignage ne prend pas de numéro du Carnet.
  else if (texte !== null) ajouterNote({ texte, origine: 'libre', sourceLabel: etiquette(l, c), horsLivre: true });
}

const parChapitre = (refs: Ref[]): Map<number, number[]> => {
  const m = new Map<number, number[]>();
  for (const [c, v] of refs) m.set(c, [...(m.get(c) ?? []), v]);
  return m;
};
function changer(l: number, refs: Ref[], f: (e: Etat, versets: number[]) => Etat): void {
  for (const [c, vs] of parChapitre(refs)) ranger(l, c, f(etatDe(l, c), vs));
}

/** Surligne des versets (références Darby) ; `null` efface. */
export const surlignerRefs = (l: number, refs: Ref[], k: string | null): void => changer(l, refs, (e, vs) => colorer(e, vs, k, aujourdhui()));
/** Enlève la couleur des versets entiers, en gardant les mots surlignés et les notes. */
export const decolorer = (l: number, refs: Ref[]): void => changer(l, refs, (e, vs) => {
  for (const v of vs) { delete e.versets[v]; if (!e.notes[v]) delete e.dates[v]; }
  return e;
});
/** La note d'un passage se range sur son premier verset. */
export const noterRefs = (l: number, refs: Ref[], texte: string): void => changer(l, refs.slice(0, 1), (e, [v]) => noter(e, v, texte, aujourdhui()));

/** Des mots d'un verset (version, chapitre, verset, caractères) ; `null` efface. */
export function surlignerMots(l: number, p: { version: string; c: number; v: number; d: number; f: number; k: string | null }, texte: string): void {
  const [cible] = versDarby(p.version, l, p.c, p.v);
  changer(l, [cible], (e, [v]) => colorerMots(e, { v, vs: p.version, c: p.c, w: p.v, d: p.d, f: p.f, k: p.k }, texte, aujourdhui(), nouvelId));
}

/** Change la couleur d'un passage de la liste, ou l'enlève (`null`) sans toucher aux autres marques ni à la note. */
export function recolorer(p: { l: number; c: number; versets: number[]; mot: Mot | null; k: string | null; note: string }, k: string | null): void {
  const e = etatDe(p.l, p.c);
  if (p.mot) e.mots = k ? e.mots.map((m) => (m.i === p.mot!.i ? { ...m, k } : m)) : e.mots.filter((m) => m.i !== p.mot!.i);
  else for (const v of p.versets) {
    if (k) { e.versets[v] = k; e.dates[v] ??= aujourdhui(); }
    // Retirer une note sans couleur : c'est la note qui s'en va.
    else { delete e.versets[v]; if (!p.k) delete e.notes[v]; if (!e.notes[v]) delete e.dates[v]; }
  }
  ranger(p.l, p.c, e);
}

/** Pour « Annuler » : l'état des chapitres touchés, tel qu'il était. */
export function instantane(l: number, refs: Ref[]): () => void {
  const avant = [...parChapitre(refs).keys()].map((c) => [c, etatDe(l, c)] as const);
  return () => { for (const [c, e] of avant) ranger(l, c, e ?? vide()); };
}

export interface Marque {
  /** Couleur du verset entier. */ k: string | null;
  /** Mots surlignés dans cette version. */ mots: Mot[];
  /** Couleur de mots surlignés dans une autre version. */ ailleurs: string | null;
  notes: string[];
}

/** Ce qu'il faut montrer sur un verset affiché. `lus` : les états déjà chargés (cf. `etats()`). */
export function marqueDe(lus: Map<string, Etat>, l: number, version: string, c: number, v: number, refs: Ref[] = versDarby(version, l, c, v)): Marque {
  const m: Marque = { k: null, mots: [], ailleurs: null, notes: [] };
  for (const [cd, vd] of refs) {
    const e = lus.get(`${l}.${cd}`);
    if (!e) continue;
    m.k ??= e.versets[vd] ?? null;
    if (e.notes[vd]) m.notes.push(e.notes[vd]);
    for (const x of e.mots) {
      if (x.v !== vd) continue;
      if (x.vs === version && x.c === c && x.w === v) m.mots.push(x);
      else if (x.vs !== version) m.ailleurs ??= x.k;
    }
  }
  return m;
}

/** Les notes du Carnet ne changent pas sans `magasin.lignes` : à lire dans un `$derived`. */
export const surveiller = (): unknown => magasin.lignes.notes;
