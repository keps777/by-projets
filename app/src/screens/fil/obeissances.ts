// Obéissances à Dieu du jour (spec §7.2) : une liste attendue chaque jour, avec un état (à faire, en cours, fait, fait avec étoile + commentaire). Fonctions pures.
export type EtatObeissance = 'afaire' | 'encours' | 'fait' | 'etoile';
export interface Obeissance { id: string; texte: string; etat: EtatObeissance; commentaire: string; /** Revient chaque jour (modèle). */ quotidienne: boolean }
/** Ce qui est gardé pour un jour : texte et état des seules lignes touchées ou ajoutées ce jour-là. */
export interface LigneJour { id: string; t: string; e: EtatObeissance; c: string }
export interface LigneModele { id: string; t: string }

export const ETATS: { valeur: EtatObeissance; label: string; court: string }[] = [
  { valeur: 'afaire', label: 'À faire', court: '○' },
  { valeur: 'encours', label: 'En cours', court: '◐' },
  { valeur: 'fait', label: 'Fait', court: '✓' },
  { valeur: 'etoile', label: 'Fait avec étoile', court: '★' }
];
export const libelleEtat = (e: EtatObeissance): string => ETATS.find((x) => x.valeur === e)?.label ?? 'À faire';
export const estEtat = (v: unknown): v is EtatObeissance => v === 'afaire' || v === 'encours' || v === 'fait' || v === 'etoile';
export const estFait = (e: EtatObeissance): boolean => e === 'fait' || e === 'etoile';

/** La liste d'un jour : d'abord les obéissances quotidiennes du modèle (avec l'état gardé ce jour, sinon « à faire »), puis les lignes propres au jour. */
export function obeissancesDuJour(modele: LigneModele[], jour: LigneJour[]): Obeissance[] {
  const parId = new Map(jour.map((l) => [l.id, l]));
  const modeles = modele.map((m): Obeissance => { const l = parId.get(m.id); return { id: m.id, texte: l?.t || m.t, etat: l?.e ?? 'afaire', commentaire: l?.c ?? '', quotidienne: true }; });
  const ids = new Set(modele.map((m) => m.id));
  const propres = jour.filter((l) => !ids.has(l.id)).map((l): Obeissance => ({ id: l.id, texte: l.t, etat: l.e, commentaire: l.c, quotidienne: false }));
  return [...modeles, ...propres];
}

/** Lecture tolérante d'un JSON enregistré (liste de lignes). */
export function lireLignes<T>(texte: string | null | undefined, valider: (x: unknown) => T | null): T[] {
  try { const j = JSON.parse(texte ?? '{}'); return Array.isArray(j?.items) ? (j.items as unknown[]).map(valider).filter((x): x is T => x !== null) : []; } catch { return []; }
}
export const ligneJour = (x: unknown): LigneJour | null => {
  const o = x as Record<string, unknown> | null;
  return o && typeof o.id === 'string' && typeof o.t === 'string' ? { id: o.id, t: o.t, e: estEtat(o.e) ? o.e : 'afaire', c: typeof o.c === 'string' ? o.c : '' } : null;
};
export const ligneModele = (x: unknown): LigneModele | null => {
  const o = x as Record<string, unknown> | null;
  return o && typeof o.id === 'string' && typeof o.t === 'string' ? { id: o.id, t: o.t } : null;
};

/** Bilan du jour : combien sont faites (avec ou sans étoile) sur combien attendues. */
export function bilan(l: Obeissance[]): { faites: number; total: number; etoiles: number } {
  return { faites: l.filter((o) => estFait(o.etat)).length, total: l.length, etoiles: l.filter((o) => o.etat === 'etoile').length };
}
