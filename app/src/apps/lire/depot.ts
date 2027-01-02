// Lecture et écriture des données de « Dévorer » (spec §23). Les livres et les pages vivent dans le point CL, exactement
// comme dans Rapports ; l'auteur reste sur le livre ; le reste (pourquoi, notes, synthèses, projets, règle) va en fiches.
import { nouvelId } from '@core/ids.ts';
import { cleDuLivre, type LivreSuivi } from '@core/lignes.ts';
import type { Jour } from '@core/types.ts';
import { ecrireFiche, enregistrerTemps, fiches, lireFiche, pointParCode, supprimerFiche } from '../commun/donnees.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { ajouterLivre, modifierPoint, retirerLivre, type NouveauLivre } from '../../data/actions/reglages.ts';
import {
  aRelire, dernierJour, finiLe, nouvelleNote, relue, pageDe, retraitPages, seancesDe, statutDe,
  type NoteLecture, type ProjetLecture, type SaisieNote, type Seance, type Statut, type Synthese
} from './logique.ts';

export const CODE = 'CL';

export interface Pret { a: string; le: Jour; retour: Jour | null }
export interface FicheLivre { pourquoi?: string; fin?: Jour | null; aRelire?: boolean; pret?: Pret | null; synthese?: Synthese | null; relectureDe?: string | null }
export interface Souhait { titre: string; auteur: string; total: number | null; pourquoi: string; ajoute: Jour; pret?: Pret | null }
export interface Regle { minutes: number; livresParAn: number; moment: string; principes: string[]; caps?: Record<string, number> }
/** L'objectif de livres d'une année : le cap choisi pour elle, sinon l'objectif courant. */
export const objectifDe = (r: Regle, annee: string): number => r.caps?.[annee] ?? r.livresParAn;
export const REGLE_VIDE: Regle = { minutes: 0, livresParAn: 0, moment: '', principes: [] };

export interface LivreVu extends LivreSuivi { page: number; statut: Statut; finiLe: Jour | null; dernier: Jour | null; fiche: FicheLivre }
export type SouhaitVu = Souhait & { id: string };
export type NoteVue = NoteLecture & { id: string };
export type ProjetVu = ProjetLecture & { id: string; cree: number };

export interface Lecture {
  pointId: string | null;
  seances: Seance[];
  livres: LivreVu[];
  souhaits: SouhaitVu[];
  notes: NoteVue[];
  projets: ProjetVu[];
  regle: Regle;
}

const E = { livre: 'lire:livre:', souhait: 'lire:souhait:', note: 'lire:note:', projet: 'lire:projet:', regle: 'lire:regle' };

/** Les saisies que le rapport lit pour le point CL (les corrections propres à un sous-projet n'en font pas partie). */
export function seancesCL(): Seance[] {
  const projet = pointParCode(CODE)?.projet_id;
  if (!projet) return [];
  const saisies = magasin.lignes.saisies.filter((s) => s.projet_id === projet && !s.sous_projet_id);
  return seancesDe(saisies, magasin.lignes.saisie_valeurs);
}

export function lecture(): Lecture {
  const point = pointParCode(CODE);
  const seances = seancesCL();
  const toutes = fiches<unknown>('lire:');
  const avec = <T>(prefixe: string) => toutes.filter((f) => f.etiquette.startsWith(prefixe)).map((f) => ({ id: f.etiquette.slice(prefixe.length), valeur: f.valeur as T, numero: f.note.numero }));
  const parLivre = new Map(avec<FicheLivre>(E.livre).map((f) => [f.id, f.valeur]));
  const livres = (point?.livres ?? []).map((l): LivreVu => {
    const page = pageDe(l, seances);
    const fiche = parLivre.get(l.id) ?? {};
    const statut = statutDe(l, page);
    return { ...l, page, statut, fiche, dernier: dernierJour(l.id, seances), finiLe: statut === 'fini' ? finiLe(l, seances) ?? fiche.fin ?? null : null };
  });
  return {
    pointId: point?.id ?? null,
    seances,
    livres,
    souhaits: avec<Souhait>(E.souhait).map((f) => ({ ...f.valeur, id: f.id })),
    notes: avec<NoteLecture>(E.note).sort((a, b) => b.numero - a.numero).map((f) => ({ ...f.valeur, id: f.id })),
    projets: avec<ProjetLecture>(E.projet).sort((a, b) => a.numero - b.numero).map((f) => ({ ...f.valeur, id: f.id, cree: f.numero })),
    regle: { ...REGLE_VIDE, ...(toutes.find((f) => f.etiquette === E.regle)?.valeur as Partial<Regle> | undefined) }
  };
}

/** Les livres en cours, le dernier lu en tête. */
export const enCours = (l: Lecture): LivreVu[] =>
  l.livres.filter((x) => x.statut === 'encours').sort((a, b) => (b.dernier ?? '').localeCompare(a.dernier ?? '') || b.page - a.page);

/** Les notes d'un livre, et celles de ses lectures précédentes. */
export function notesDuLivre(l: Lecture, id: string): NoteVue[] {
  const ids = new Set<string>();
  for (let x: string | null | undefined = id; x && !ids.has(x); x = l.livres.find((b) => b.id === x)?.fiche.relectureDe) ids.add(x);
  return l.notes.filter((n) => n.livre && ids.has(n.livre));
}

export const titreDe = (l: Lecture, id: string | null | undefined): string =>
  (id && (l.livres.find((b) => b.id === id)?.titre ?? l.souhaits.find((b) => b.id === id)?.titre)) || 'Note libre';

// ------------------------------------------------------------------ écritures : livres

export function majFicheLivre(id: string, patch: Partial<FicheLivre>): void {
  ecrireFiche<FicheLivre>(E.livre + id, { ...lireFiche<FicheLivre>(E.livre + id), ...patch });
}

/** Ajoute un livre au point CL (il entre dans le rapport du jour). */
export function commencerNouveau(n: NouveauLivre & { pourquoi?: string; fin?: Jour | null }): string | null {
  const pointId = pointParCode(CODE)?.id;
  const id = pointId ? ajouterLivre(pointId, n) : null;
  if (id && (n.pourquoi?.trim() || n.fin)) majFicheLivre(id, { pourquoi: n.pourquoi?.trim(), fin: n.fin });
  return id;
}

/** Un livre « à lire » reste hors du rapport tant qu'il n'est pas commencé. */
export function ajouterSouhait(s: Omit<Souhait, 'ajoute'>, jour: Jour): string {
  const id = nouvelId();
  ecrireFiche<Souhait>(E.souhait + id, { ...s, titre: s.titre.trim(), auteur: s.auteur.trim(), pourquoi: s.pourquoi.trim(), ajoute: jour });
  return id;
}
export const majSouhait = (s: SouhaitVu, patch: Partial<Souhait>) => { const { id, ...valeur } = s; ecrireFiche<Souhait>(E.souhait + id, { ...valeur, ...patch }); };
export const retirerSouhait = (id: string) => supprimerFiche(E.souhait + id);

/** Commencer un livre « à lire » : il rejoint le point CL, ses projets le suivent. Rend son nouvel identifiant. */
export function commencerSouhait(s: SouhaitVu): string | null {
  const id = commencerNouveau({ titre: s.titre, auteur: s.auteur, total: s.total, pourquoi: s.pourquoi });
  if (!id) return null;
  if (s.pret) majFicheLivre(id, { pret: s.pret });
  for (const p of lecture().projets) if (p.livres.includes(s.id)) majProjet(p, { livres: p.livres.map((r) => (r === s.id ? id : r)) });
  retirerSouhait(s.id);
  return id;
}

/** Une nouvelle lecture : un nouveau suivi au point CL (les rapports passés gardent la première). */
export function relireDepuisLeDebut(l: LivreVu): string | null {
  const id = commencerNouveau({ titre: l.titre, auteur: l.auteur, total: l.total });
  if (!id) return null;
  majFicheLivre(id, { relectureDe: l.id, pourquoi: l.fiche.pourquoi });
  majFicheLivre(l.id, { aRelire: false });
  return id;
}

export function modifierLivre(id: string, patch: Partial<Pick<LivreSuivi, 'titre' | 'auteur' | 'total' | 'actif' | 'retireLe' | 'depart'>>): void {
  const p = pointParCode(CODE);
  if (p) modifierPoint(p.id, { livres: (p.livres ?? []).map((x) => (x.id === id ? { ...x, ...patch } : x)) });
}
export const mettreDeCote = (id: string) => { const p = pointParCode(CODE); if (p) retirerLivre(p.id, id); };
export const reprendreLivre = (id: string) => modifierLivre(id, { actif: true, retireLe: null });

/** Ajoute des pages lues aujourd'hui sans chrono (lues sur papier, ailleurs). */
export const ajouterPages = (id: string, pages: number, jour: Jour) =>
  enregistrerTemps(CODE, jour, 0, [{ cle: cleDuLivre(id), type: 'nombre', num: pages }]);

/** Met la page atteinte à `page`. Vers le haut : lues aujourd'hui ou avant le suivi. Vers le bas : on retire des dernières séances. */
export function corrigerPage(l: LivreVu, page: number, jour: Jour, luesAujourdhui: boolean): void {
  const cible = Math.max(0, Math.round(l.total ? Math.min(page, l.total) : page));
  const ecart = cible - l.page;
  if (ecart > 0) {
    if (luesAujourdhui) ajouterPages(l.id, ecart, jour);
    else modifierLivre(l.id, { depart: l.depart + ecart });
    return;
  }
  if (!ecart) return;
  const { modifs, surDepart } = retraitPages(l.id, seancesCL(), -ecart);
  for (const m of modifs) {
    const v = magasin.lignes.saisie_valeurs.find((x) => x.saisie_id === m.saisie && x.cle === cleDuLivre(l.id));
    if (!v) continue;
    if (m.reste > 0) magasin.ecrire('saisie_valeurs', { id: v.id, valeur_num: m.reste });
    else magasin.supprimer('saisie_valeurs', v.id);
  }
  if (surDepart) modifierLivre(l.id, { depart: Math.max(0, l.depart - surDepart) });
}

// ------------------------------------------------------------------ notes, synthèses, projets, règle

export function ajouterNoteLecture(n: SaisieNote, jour: Jour): string | null {
  if (!n.texte.trim() && !n.photos?.length) return null;
  const id = nouvelId();
  ecrireFiche<NoteLecture>(E.note + id, nouvelleNote(n, jour));
  return id;
}
export function majNote(n: NoteVue, patch: Partial<NoteLecture>): void {
  const { id, ...valeur } = n;
  ecrireFiche<NoteLecture>(E.note + id, { ...valeur, ...patch });
}
export const retirerNote = (id: string) => supprimerFiche(E.note + id);

export function ajouterProjet(p: ProjetLecture): string {
  const id = nouvelId();
  ecrireFiche<ProjetLecture>(E.projet + id, p);
  return id;
}
export function majProjet(p: ProjetVu, patch: Partial<ProjetLecture>): void {
  const { id, cree: _, ...valeur } = p;
  ecrireFiche<ProjetLecture>(E.projet + id, { ...valeur, ...patch });
}
export const retirerProjet = (id: string) => supprimerFiche(E.projet + id);

export const ecrireRegle = (r: Regle) => ecrireFiche<Regle>(E.regle, r);

/** L'acte d'une synthèse devient un pas à vivre (une seule note par livre, mise à jour avec la synthèse). */
export function noterActe(livre: string, texte: string, jour: Jour): void {
  const id = `acte-${livre}`;
  const deja = lireFiche<NoteLecture>(E.note + id);
  if (!texte.trim()) { if (deja && !deja.vecu) retirerNote(id); return; }
  if (deja?.texte === texte.trim()) return;
  ecrireFiche<NoteLecture>(E.note + id, nouvelleNote({ livre, type: 'vivre', texte }, jour));
}

/** La file de relecture : les notes dues, puis les synthèses dues. */
export function aRevoir(l: Lecture, jour: Jour): { note: NoteVue | null; livre: LivreVu | null }[] {
  return [
    ...aRelire(l.notes, jour).map((note) => ({ note, livre: null })),
    ...l.livres.filter((b) => b.fiche.synthese?.prochain && b.fiche.synthese.prochain <= jour).map((livre) => ({ note: null, livre }))
  ];
}

/** « Je m'en souviens » (su) ou « Demain » sur un élément de la file. */
export function repondreRelecture(x: { note: NoteVue | null; livre: LivreVu | null }, su: boolean, jour: Jour): void {
  if (x.note) return majNote(x.note, relue(x.note, su, jour));
  const s = x.livre?.fiche.synthese;
  if (!x.livre || !s) return;
  // Une synthèse part de la marche des 14 jours ; « Demain » la ramène au début.
  const r = relue({ rang: su ? Math.max(s.rang, 3) : 0, prochain: jour }, su, jour);
  majFicheLivre(x.livre.id, { synthese: { ...s, rang: r.rang, prochain: r.prochain } });
}
