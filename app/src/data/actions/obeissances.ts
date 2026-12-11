// Obéissances à Dieu du jour : gardées dans des notes cachées (`obeissances:<jour>` et le modèle `obeissances-modele`), synchronisées comme le reste, sans colonne de plus.
import type { Jour } from '@core/types.ts';
import { nouvelId } from '@core/ids.ts';
import { ajouterNote, modifierNote, toutesLesNotes } from './notes.ts';
import { ligneJour, ligneModele, lireLignes, MODELE_PAR_DEFAUT, obeissancesDuJour as fusion, type EtatObeissance, type LigneJour, type LigneModele, type Obeissance } from '../../screens/fil/obeissances.ts';

export const OBEISSANCES = 'obeissances';
const ETIQ_MODELE = `${OBEISSANCES}-modele`;
const etiqJour = (j: Jour) => `${OBEISSANCES}:${j}`;
const note = (label: string) => toutesLesNotes().find((n) => n.source_label === label);

/** Modèle quotidien : le sien dès qu'il en a fait un (même vide), sinon celui de départ. */
const modele = (): LigneModele[] => { const n = note(ETIQ_MODELE); return n ? lireLignes(n.texte, ligneModele) : MODELE_PAR_DEFAUT; };
const lignesDe = (j: Jour): LigneJour[] => lireLignes(note(etiqJour(j))?.texte, ligneJour);
function ecrire(label: string, items: unknown[]): void {
  const texte = JSON.stringify({ items }); const n = note(label);
  if (n) modifierNote(n.id, texte); else ajouterNote({ texte, origine: 'libre', sourceLabel: label });
}

/** Liste du jour (modèle quotidien + lignes du jour). */
export const obeissancesDuJour = (j: Jour): Obeissance[] => fusion(modele(), lignesDe(j), j);

/** Enregistre la liste complète du jour (toutes les lignes, pour que les jours passés restent figés). */
function figer(j: Jour, liste: Obeissance[]): void { ecrire(etiqJour(j), liste.map((o) => ({ id: o.id, t: o.texte, e: o.etat, c: o.commentaire }))); }

export function ajouterObeissance(j: Jour, texte: string, quotidienne: boolean): void {
  const t = texte.trim(); if (!t) return;
  const id = nouvelId();
  if (quotidienne) ecrire(ETIQ_MODELE, [...modele(), { id, t }]);
  figer(j, [...obeissancesDuJour(j), { id, texte: t, etat: 'afaire', commentaire: '', quotidienne }]);
}
export function changerEtat(j: Jour, id: string, etat: EtatObeissance): void {
  figer(j, obeissancesDuJour(j).map((o) => (o.id === id ? { ...o, etat, commentaire: etat === 'etoile' ? o.commentaire : '' } : o)));
}
export function commenterObeissance(j: Jour, id: string, commentaire: string): void {
  figer(j, obeissancesDuJour(j).map((o) => (o.id === id ? { ...o, commentaire: commentaire.trim() } : o)));
}
/** Retire une obéissance de ce jour ; si elle est quotidienne, elle disparaît aussi des jours à venir (les jours déjà figés la gardent). */
export function retirerObeissance(j: Jour, id: string): void {
  const reste = obeissancesDuJour(j).filter((o) => o.id !== id);
  if (modele().some((m) => m.id === id)) ecrire(ETIQ_MODELE, modele().filter((m) => m.id !== id));
  figer(j, reste);
}
