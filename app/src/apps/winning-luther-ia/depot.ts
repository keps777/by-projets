// Données de « Winning - Luther IA » : des fiches « winningia: » (spec §20, §42).
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { PREFIXES, ecrireFiche, enregistrerTemps, fiches, lireFiche, supprimerFiche } from '../commun/donnees.ts';
import { cocher, delier, lier, lundi, plusJours } from './logique.ts';
import { REGLAGES, type Avec, type Etape, type Geste, type Personne, type Reglages, type RendezVous, type Semaine, type Suite } from './modele.ts';
import { accorder, retirer } from './rapport.ts';

const P = PREFIXES.winningia;
const liste = <T>(type: string): Avec<T>[] => fiches<T>(`${P}${type}:`).map((f) => ({ id: f.etiquette.slice(P.length + type.length + 1), v: f.valeur }));
const lire = <T>(type: string, id: string) => lireFiche<T>(`${P}${type}:${id}`);
const ecrire = <T>(type: string, id: string, v: T) => ecrireFiche(`${P}${type}:${id}`, v);
const oter = (type: string, id: string) => supprimerFiche(`${P}${type}:${id}`);

/* ——— Personnes ——— */
export const personnes = () => liste<Personne>('personne');
export const personne = (id: string) => lire<Personne>('personne', id);

const effets = {
  ecrire: (point: 'EVANG' | 'ÂMES') => enregistrerTemps(point, aujourdhui(), 0, [{ cle: point === 'EVANG' ? 'nombre:personnes' : 'nombre:ames', type: 'nombre', num: 1 }]),
  effacer: (saisie: string) => { if (magasin.trouver('saisies', saisie)) magasin.supprimer('saisies', saisie); }
};
function surPersonne(id: string, champs: (p: Personne) => Partial<Personne>): void {
  const p = personne(id);
  if (p) ecrire<Personne>('personne', id, { ...p, ...champs(p) });
}
const propre = (s: Suite | null): Suite | null => (s && s.texte.trim() ? { texte: s.texte.trim(), jour: s.jour || null } : null);

export function ajouterPersonne(o: { prenom: string; etape: Etape; suite: Suite | null }): string {
  const id = nouvelId();
  ecrire<Personne>('personne', id, { prenom: o.prenom.trim(), etape: o.etape, suite: propre(o.suite), prie: null, cree: aujourdhui(), rapport: accorder({}, o.etape, effets) });
  return id;
}
export const changerEtape = (id: string, etape: Etape) => surPersonne(id, (p) => ({ etape, rapport: accorder(p.rapport, etape, effets) }));
export const changerPrenom = (id: string, prenom: string) => { if (prenom.trim()) surPersonne(id, () => ({ prenom: prenom.trim() })); };
export const garderSuite = (id: string, suite: Suite | null) => surPersonne(id, () => ({ suite: propre(suite) }));
export const basculerPriere = (id: string) => surPersonne(id, (p) => ({ prie: p.prie === aujourdhui() ? null : aujourdhui() }));
export const retirerDuRapport = (id: string) => surPersonne(id, (p) => ({ rapport: retirer(p.rapport, effets.effacer) }));
/** Ce qui a été compté au rapport reste. */
export const supprimerPersonne = (id: string) => oter('personne', id);

/* ——— La semaine ——— */
export const semaine = (lun: string): Semaine => lire<Semaine>('semaine', lun) ?? {};
export const semaines = () => new Map(liste<Semaine>('semaine').map((s) => [s.id, s.v]));
/** Le jour d'une coche : aujourd'hui, ou le dimanche d'une semaine passée. */
const jourDans = (lun: string) => (lun === lundi(aujourdhui()) ? aujourdhui() : plusJours(lun, 6));
export const toucher = (lun: string, g: Geste, rang: number) => ecrire<Semaine>('semaine', lun, cocher(semaine(lun), g, rang, jourDans(lun)));

/* ——— Rendez-vous ——— */
export const rendezVous = () => liste<RendezVous>('rv');
export const unRendezVous = (id: string) => lire<RendezVous>('rv', id);

/** Un tournoi tenu coche la semaine de sa date ; le corriger ou le retirer suit. */
function suivre(id: string, avant: RendezVous | null, apres: RendezVous | null): void {
  const compte = (r: RendezVous | null) => (r?.sorte === 'tournoi' && r.tenu ? lundi(r.jour) : null);
  const de = compte(avant), vers = compte(apres);
  if (de === vers) return;
  if (de) ecrire<Semaine>('semaine', de, delier(semaine(de), 'tournoi', id));
  if (vers) ecrire<Semaine>('semaine', vers, lier(semaine(vers), 'tournoi', id, apres!.jour));
}
export function garderRendezVous(id: string | null, v: RendezVous): string {
  const cle = id ?? nouvelId();
  const net = { ...v, titre: v.titre.trim(), lieu: v.lieu.trim(), tenu: v.sorte !== 'vague' && v.tenu && v.jour <= aujourdhui() };
  suivre(cle, unRendezVous(cle), net);
  ecrire<RendezVous>('rv', cle, net);
  return cle;
}
export function supprimerRendezVous(id: string): void {
  suivre(id, unRendezVous(id), null);
  oter('rv', id);
}

/* ——— Parcours ——— */
export const demandes = (mois: string): number => lireFiche<{ n: number }>(`${P}mois:${mois}`)?.n ?? 0;
export const noterDemandes = (mois: string, n: number) => ecrireFiche(`${P}mois:${mois}`, { n: Math.max(0, Math.min(100_000, Math.round(n) || 0)) });
export const reglages = (): Reglages => ({ ...REGLAGES, ...lireFiche<Partial<Reglages>>(`${P}reglages`) });
export const regler = (r: Reglages) => ecrireFiche(`${P}reglages`, r);
