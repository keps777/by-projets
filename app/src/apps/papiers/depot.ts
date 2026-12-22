// Lecture et écriture des fiches `papiers:p:<id>` (spec §28.5).
import { nouvelId } from '@core/ids.ts';
import type { Jour } from '@core/types.ts';
import { PREFIXES, ecrireFiche, fiches, lireFiche, supprimerFiche } from '../commun/donnees.ts';
import { jourLong } from './dates.ts';
import { trier } from './logique.ts';
import { ETAPES_EXEMPLE, type Contenu, type Etape, type Evenement, type Papier, type Saisie } from './modele.ts';

const PREFIXE = `${PREFIXES.papiers}p:`;

export const papiers = (): Papier[] => trier(fiches<Contenu>(PREFIXE).map((f) => ({ ...f.valeur, id: f.etiquette.slice(PREFIXE.length) })));

export function papier(id: string): Papier | null {
  const c = lireFiche<Contenu>(PREFIXE + id);
  return c ? { ...c, id } : null;
}

const propre = (s: Saisie): Saisie => ({
  type: s.type, nom: s.nom.trim(), titulaire: s.titulaire.trim(), echeance: s.echeance || null, original: s.original.trim(), delaiMois: s.delaiMois
});

export function creer(s: Saisie): string {
  const id = nouvelId();
  ecrireFiche<Contenu>(PREFIXE + id, { ...propre(s), etapes: [], historique: [] });
  return id;
}

function changer(id: string, f: (c: Contenu) => Partial<Contenu>): void {
  const c = lireFiche<Contenu>(PREFIXE + id);
  if (c) ecrireFiche<Contenu>(PREFIXE + id, { ...c, ...f(c) });
}

export const corriger = (id: string, s: Saisie) => changer(id, () => propre(s));
export const supprimer = (id: string) => supprimerFiche(PREFIXE + id);

// ——— Chemin de renouvellement ———
const etape = (nom: string, avant: Jour | null = null): Etape => ({ id: nouvelId(), nom: nom.trim(), avant, faitLe: null });

export const ajouterEtape = (id: string, nom: string, avant: Jour | null) => changer(id, (c) => ({ etapes: [...c.etapes, etape(nom, avant)] }));
export const poserExemple = (id: string) => changer(id, (c) => (c.etapes.length ? {} : { etapes: ETAPES_EXEMPLE.map((n) => etape(n)) }));
export const corrigerEtape = (id: string, etapeId: string, v: Partial<Omit<Etape, 'id'>>) =>
  changer(id, (c) => ({ etapes: c.etapes.map((e) => (e.id === etapeId ? { ...e, ...v } : e)) }));
export const retirerEtape = (id: string, etapeId: string) => changer(id, (c) => ({ etapes: c.etapes.filter((e) => e.id !== etapeId) }));

// ——— Historique ———
const recents = (h: Evenement[]) => [...h].sort((a, b) => b.jour.localeCompare(a.jour));

export const ajouterEvenement = (id: string, jour: Jour, texte: string) =>
  changer(id, (c) => ({ historique: recents([{ id: nouvelId(), jour, texte: texte.trim() }, ...c.historique]) }));
export const corrigerEvenement = (id: string, evId: string, jour: Jour, texte: string) =>
  changer(id, (c) => ({ historique: recents(c.historique.map((e) => (e.id === evId ? { id: evId, jour, texte: texte.trim() } : e))) }));
export const retirerEvenement = (id: string, evId: string) => changer(id, (c) => ({ historique: c.historique.filter((e) => e.id !== evId) }));

/** Le nouveau document est arrivé : nouvelle échéance, une ligne d'historique, les étapes repartent de zéro. */
export function renouveler(id: string, jour: Jour, echeance: Jour | null): void {
  changer(id, (c) => ({
    echeance,
    etapes: c.etapes.map((e) => ({ ...e, avant: null, faitLe: null })),
    historique: recents([{ id: nouvelId(), jour, texte: c.echeance ? `Renouvelé. Ancienne échéance : ${jourLong(c.echeance)}.` : 'Renouvelé.' }, ...c.historique])
  }));
}
