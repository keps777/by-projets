// Accès aux données communes des applications : tout passe par le magasin de Luther Life (hors ligne + synchronisation).
// Le temps va dans le point du rapport de l'application ; le reste (méditations, sujets, notes de lecture) dans des
// « fiches » : une note cachée dont `source_label` porte l'étiquette et `texte` le JSON. Aucune table de plus (spec §20).
import type { Note, PointRapportLigne } from '@core/lignes.ts';
import type { Jour } from '@core/types.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { ajouterNote, modifierNote, supprimerNote, toutesLesNotes } from '../../data/actions/notes.ts';
import { enregistrerSession, type ValeurSession } from '../../screens/rapports/session.ts';

export const PREFIXES = { rdqd: 'rdqd:', priere: 'priere:', lire: 'lire:', rendu: 'rendu:',
  finances: 'finances:', jeuner: 'jeuner:', donner: 'donner:', papiers: 'papiers:', winning: 'winning:', muslim: 'muslim:', famille: 'famille:', disciple: 'disciple:', actions: 'actions:',
  servir: 'servir:', perseverer: 'perseverer:', batir: 'batir:', portails: 'portails:',
  mabible: 'mabible:',
  retraites: 'retraites:', ensemble: 'ensemble:', offrir: 'offrir:',
  winningia: 'winningia:', assemblee: 'assemblee:', agents: 'agents:',
  dormir: 'dormir:', aujourdhui: 'aujourdhui:' } as const;

export const pointParCode = (code: string): PointRapportLigne | undefined => magasin.lignes.points_rapport.find((p) => p.code === code && p.actif) ?? magasin.lignes.points_rapport.find((p) => p.code === code);

/** Enregistre un temps (et d'autres mesures) au point du rapport ; rend l'identifiant de la saisie, ou null. */
export function enregistrerTemps(code: string, jour: Jour, secondes: number, autres: ValeurSession[] = []): string | null {
  const projet = pointParCode(code)?.projet_id;
  return projet ? enregistrerSession(projet, jour, secondes, autres) : null;
}

/** Secondes enregistrées par jour sur le projet du point (toutes sources confondues). */
export function tempsParJour(code: string): Map<Jour, number> {
  const projet = pointParCode(code)?.projet_id;
  const total = new Map<Jour, number>();
  if (!projet) return total;
  const jourDe = new Map(magasin.lignes.saisies.filter((s) => s.projet_id === projet).map((s) => [s.id, s.jour]));
  for (const v of magasin.lignes.saisie_valeurs) {
    const jour = v.cle === 'temps' ? jourDe.get(v.saisie_id) : undefined;
    if (jour) total.set(jour, (total.get(jour) ?? 0) + Number(v.valeur_num ?? 0));
  }
  return total;
}

export interface Fiche<T> { etiquette: string; valeur: T; note: Note }

const lire = <T>(n: Note): T | null => { try { return JSON.parse(n.texte) as T; } catch { return null; } };

/** Les fiches dont l'étiquette commence par `prefixe` (une par étiquette : la plus récemment écrite), dans l'ordre de création. */
export function fiches<T>(prefixe: string): Fiche<T>[] {
  const par = new Map<string, Note>();
  for (const n of toutesLesNotes()) {
    const e = n.source_label;
    if (!e?.startsWith(prefixe)) continue;
    const deja = par.get(e);
    if (!deja || n.updated_at > deja.updated_at) par.set(e, n);
  }
  return [...par].flatMap(([etiquette, note]) => { const valeur = lire<T>(note); return valeur === null ? [] : [{ etiquette, valeur, note }]; });
}

export const lireFiche = <T>(etiquette: string): T | null => fiches<T>(etiquette).find((f) => f.etiquette === etiquette)?.valeur ?? null;

export function ecrireFiche<T>(etiquette: string, valeur: T): void {
  const texte = JSON.stringify(valeur);
  const deja = fiches<T>(etiquette).find((f) => f.etiquette === etiquette);
  if (deja) modifierNote(deja.note.id, texte);
  else ajouterNote({ texte, origine: 'libre', sourceLabel: etiquette, horsLivre: true });
}

export function supprimerFiche(etiquette: string): void {
  for (const n of toutesLesNotes()) if (n.source_label === etiquette) supprimerNote(n.id);
}
