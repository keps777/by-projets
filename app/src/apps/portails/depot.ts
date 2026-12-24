// Données des portails : des fiches « portails: » (spec §37).
import { nouvelId } from '@core/ids.ts';
import type { Jour } from '@core/types.ts';
import { PREFIXES, ecrireFiche, fiches, lireFiche, supprimerFiche } from '../commun/donnees.ts';
import { adresseSure } from './adresses.ts';
import { DEFAUTS, fusion, type Lien, type Portail } from './liens.ts';
import type { Modele } from './demander.ts';
import type { Proche } from './proches.ts';
import type { Idee } from './publier.ts';
import type { Creation, Reunion, Travail } from './ouvrage.ts';

const P = PREFIXES.portails;
type Genre = 'lien' | 'modele' | 'proche' | 'idee' | 'travail' | 'reunion' | 'creation';
const cle = (g: Genre, id: string) => `${P}${g}:${id}`;
const liste = <T extends { id: string }>(g: Genre): T[] => fiches<T>(`${P}${g}:`).map((f) => f.valeur).filter((v) => !!v?.id);
const lire = <T>(g: Genre, id: string): T | null => lireFiche<T>(cle(g, id));
const ecrire = <T extends { id: string }>(g: Genre, v: T): string => { ecrireFiche(cle(g, v.id), v); return v.id; };
const oter = (g: Genre) => (id: string): void => supprimerFiche(cle(g, id));

/* Liens */
export const liens = (): Lien[] => fusion(liste<Lien>('lien'));
export const lien = (id: string): Lien | null => liens().find((l) => l.id === id) ?? null;
/** Ajoute ou corrige un lien ; rend son identifiant, ou null si le nom manque ou si l'adresse est refusée. */
export function enregistrerLien(l: { id?: string; portail: Portail; nom: string; url: string }): string | null {
  const nom = l.nom.trim();
  const url = adresseSure(l.url);
  if (!nom || !url) return null;
  return ecrire<Lien>('lien', { id: l.id ?? nouvelId(), portail: l.portail, nom, url });
}
export function supprimerLien(id: string): void {
  const origine = DEFAUTS.find((l) => l.id === id);
  if (origine) ecrire<Lien>('lien', { ...origine, supprime: true });
  else oter('lien')(id);
}
/** Les outils d'origine retirés d'un portail (ou partis vers un autre). */
export const manquants = (portail: Portail): Lien[] => {
  const la = new Set(liens().filter((l) => l.portail === portail).map((l) => l.id));
  return DEFAUTS.filter((l) => l.portail === portail && !la.has(l.id));
};
export const remettre = (portail: Portail): void => { for (const l of manquants(portail)) oter('lien')(l.id); };

/* Modèles de demande */
export const modeles = (): Modele[] => liste<Modele>('modele');
export function enregistrerModele(m: Omit<Modele, 'id'> & { id?: string }): string | null {
  if (!m.nom.trim() || !m.texte.trim()) return null;
  return ecrire<Modele>('modele', { id: m.id ?? nouvelId(), nom: m.nom.trim(), description: m.description.trim(), texte: m.texte.trim() });
}
export const supprimerModele = oter('modele');

/* Proches */
export const proches = (): Proche[] => liste<Proche>('proche');
export function enregistrerProche(p: Omit<Proche, 'id'> & { id?: string }): string | null {
  const prenom = p.prenom.trim();
  if (!prenom) return null;
  return ecrire<Proche>('proche', { id: p.id ?? nouvelId(), prenom, cercle: p.cercle, tel: p.tel.trim(), dernier: p.dernier || null, note: p.note.trim() });
}
export const supprimerProche = oter('proche');
export function noterContact(id: string, jour: Jour | null): void {
  const p = lire<Proche>('proche', id);
  if (p) ecrire('proche', { ...p, dernier: jour });
}

/* Idées, publications, sujet */
export const idees = (): Idee[] => liste<Idee>('idee');
export function enregistrerIdee(i: { id?: string; texte: string; prevu: Jour | null }): string | null {
  if (!i.texte.trim()) return null;
  const avant = i.id ? lire<Idee>('idee', i.id) : null;
  return ecrire<Idee>('idee', { id: i.id ?? nouvelId(), texte: i.texte.trim(), prevu: i.prevu || null, publiee: avant?.publiee ?? null });
}
export const supprimerIdee = oter('idee');
export const publications = (): Set<Jour> => new Set(fiches<{ jour: Jour }>(`${P}publication:`).map((f) => f.valeur.jour));
export function cocher(jour: Jour, publie = !publications().has(jour)): void {
  if (publie) ecrireFiche(`${P}publication:${jour}`, { jour });
  else supprimerFiche(`${P}publication:${jour}`);
}
/** « C'est publié » : coche le jour et range l'idée. `jour` null la remet à publier (le jour reste coché). */
export function publierIdee(id: string, jour: Jour | null): void {
  const i = lire<Idee>('idee', id);
  if (!i) return;
  ecrire('idee', { ...i, publiee: jour });
  if (jour) cocher(jour, true);
}
export const sujet = (): string => lireFiche<{ texte: string }>(`${P}sujet`)?.texte ?? '';
export function enregistrerSujet(texte: string): void {
  if (texte.trim()) ecrireFiche(`${P}sujet`, { texte: texte.trim() });
  else supprimerFiche(`${P}sujet`);
}

/* Travaux et réunions */
export const travaux = (): Travail[] => liste<Travail>('travail');
/** Le lien est facultatif, mais s'il est là il doit être permis. */
const lienFacultatif = (l: string): string | null => (l.trim() ? adresseSure(l) : '');
export function enregistrerTravail(t: { id?: string; nom: string; lien: string; note: string }, maintenant = Date.now()): string | null {
  const url = lienFacultatif(t.lien);
  if (!t.nom.trim() || url === null) return null;
  const avant = t.id ? lire<Travail>('travail', t.id) : null;
  return ecrire<Travail>('travail', { id: t.id ?? nouvelId(), nom: t.nom.trim(), lien: url, note: t.note.trim(), touche: avant?.touche ?? maintenant, fini: avant?.fini ?? false });
}
export function changerTravail(id: string, c: Partial<Pick<Travail, 'fini' | 'touche'>>): void {
  const t = lire<Travail>('travail', id);
  if (t) ecrire('travail', { ...t, ...c });
}
export const supprimerTravail = oter('travail');
export const listeReunions = (): Reunion[] => liste<Reunion>('reunion');
export function enregistrerReunion(r: Omit<Reunion, 'id'> & { id?: string }): string | null {
  const url = lienFacultatif(r.lien);
  if (!r.nom.trim() || !r.jour || url === null) return null;
  return ecrire<Reunion>('reunion', { id: r.id ?? nouvelId(), nom: r.nom.trim(), jour: r.jour, heure: r.heure, lien: url });
}
export const supprimerReunion = oter('reunion');

/* Créations */
export const creations = (): Creation[] => liste<Creation>('creation');
export function enregistrerCreation(c: { id?: string; nom: string; atelier: string; lien: string; echeance: Jour | null; note: string }, maintenant = Date.now()): string | null {
  const url = lienFacultatif(c.lien);
  if (!c.nom.trim() || url === null) return null;
  const avant = c.id ? lire<Creation>('creation', c.id) : null;
  return ecrire<Creation>('creation', { id: c.id ?? nouvelId(), nom: c.nom.trim(), atelier: c.atelier, lien: url, echeance: c.echeance || null, note: c.note.trim(),
    etape: avant?.etape ?? 0, touche: avant?.touche ?? maintenant, fini: avant?.fini ?? false });
}
export function changerCreation(id: string, c: Partial<Pick<Creation, 'fini' | 'touche' | 'etape'>>): void {
  const x = lire<Creation>('creation', id);
  if (x) ecrire('creation', { ...x, ...c });
}
export const supprimerCreation = oter('creation');
