// Lecture et écriture des fiches `finances:` (spec §25). Les calculs restent dans logique/.
import type { Jour } from '@core/types.ts';
import { nouvelId } from '@core/ids.ts';
import { ecrireFiche, fiches, supprimerFiche, PREFIXES } from '../commun/donnees.ts';
import { refleter } from '../donner-a-dieu/rapport.ts';
import { clePayee } from './logique/factures.ts';
import { idVersement } from './logique/repartition.ts';
import type { Depense, Don, Enveloppe, Facture, Objectif, Paie, Reglages, Revenu, Solde, TypeDon, Versement, Virement } from './logique/types.ts';

export interface Tout {
  reglages: Reglages | null; enveloppes: Enveloppe[]; factures: Facture[]; payees: Set<string>;
  objectifs: Objectif[]; versements: Versement[]; depenses: Depense[]; paies: Map<Jour, Paie>; dons: Don[]; soldes: Solde[];
  revenus: Revenu[]; virements: Virement[];
}

export function charger(): Tout {
  const t: Tout = { reglages: null, enveloppes: [], factures: [], payees: new Set(), objectifs: [], versements: [], depenses: [], paies: new Map(), dons: [], soldes: [], revenus: [], virements: [] };
  for (const { etiquette, valeur } of fiches<unknown>(PREFIXES.finances)) {
    const [sorte, ...suite] = etiquette.slice(PREFIXES.finances.length).split(':');
    const cle = suite.join(':');
    switch (sorte) {
      case 'reglages': t.reglages = valeur as Reglages; break;
      case 'env': t.enveloppes.push(valeur as Enveloppe); break;
      case 'fac': t.factures.push(valeur as Facture); break;
      case 'payee': t.payees.add(cle); break;
      case 'obj': t.objectifs.push(valeur as Objectif); break;
      case 'vers': t.versements.push(valeur as Versement); break;
      case 'dep': t.depenses.push(valeur as Depense); break;
      case 'paie': t.paies.set(cle, valeur as Paie); break;
      case 'don': t.dons.push(valeur as Don); break;
      case 'solde': t.soldes.push(valeur as Solde); break;
      case 'rev': t.revenus.push(valeur as Revenu); break;
      case 'vir': t.virements.push(valeur as Virement); break;
    }
  }
  t.enveloppes.sort((a, b) => a.ordre - b.ordre);
  t.objectifs.sort((a, b) => a.ordre - b.ordre);
  t.factures.sort((a, b) => a.nom.localeCompare(b.nom));
  t.depenses.sort((a, b) => b.jour.localeCompare(a.jour) || b.ts - a.ts);
  t.versements.sort((a, b) => b.jour.localeCompare(a.jour));
  t.dons.sort((a, b) => b.jour.localeCompare(a.jour));
  t.soldes.sort((a, b) => a.jour.localeCompare(b.jour));
  t.revenus.sort((a, b) => b.jour.localeCompare(a.jour));
  t.virements.sort((a, b) => b.jour.localeCompare(a.jour));
  return t;
}

const ecrire = <T>(cle: string, v: T) => ecrireFiche(PREFIXES.finances + cle, v);
const effacer = (cle: string) => supprimerFiche(PREFIXES.finances + cle);
export const nouveau = (): string => nouvelId();

export const ecrireReglages = (r: Reglages) => ecrire('reglages', r);
export const ecrireEnveloppe = (e: Enveloppe) => ecrire(`env:${e.id}`, e);
/** Retire un objectif ou une enveloppe supprimés des répartitions déjà figées. */
function oublier(champ: 'objectifs' | 'enveloppes', id: string): void {
  for (const p of charger().paies.values()) {
    if (!(id in p[champ])) continue;
    const reste = { ...p[champ] };
    delete reste[id];
    ecrirePaie({ ...p, [champ]: reste });
  }
}
/** Les dépenses déjà notées restent : elles comptent toujours dans le total. */
export function supprimerEnveloppe(id: string): void {
  oublier('enveloppes', id);
  for (const v of charger().virements) if (v.de === id || v.vers === id) effacer(`vir:${v.id}`);
  effacer(`env:${id}`);
}
export const ecrireFacture = (f: Facture) => ecrire(`fac:${f.id}`, f);
export const supprimerFacture = (id: string) => effacer(`fac:${id}`);
export function marquerPayee(factureId: string, jour: Jour, oui: boolean): void {
  const cle = `payee:${clePayee(factureId, jour)}`;
  if (oui) ecrire(cle, true); else effacer(cle);
}
export const ecrireObjectif = (o: Objectif) => ecrire(`obj:${o.id}`, o);
export function supprimerObjectif(id: string): void {
  for (const v of charger().versements) if (v.objectif === id) effacer(`vers:${v.id}`);
  oublier('objectifs', id);
  effacer(`obj:${id}`);
}
export const ecrireVersement = (v: Versement) => ecrire(`vers:${v.id}`, v);
export const supprimerVersement = (id: string) => effacer(`vers:${id}`);
export const ecrireDepense = (d: Depense) => ecrire(`dep:${d.id}`, d);
export const supprimerDepense = (id: string) => effacer(`dep:${id}`);
export const ecrirePaie = (p: Paie) => ecrire(`paie:${p.jour}`, p);

/** Fige la répartition et met de côté les montants des objectifs (revalider remplace). */
export function validerPaie(p: Paie): void {
  ecrirePaie({ ...p, validee: true });
  for (const [objectif, cents] of Object.entries(p.objectifs)) {
    const id = idVersement(p.jour, objectif);
    if (cents > 0) ecrireVersement({ id, objectif, jour: p.jour, cents }); else supprimerVersement(id);
  }
}

/** La dîme et l'offrande d'une paie ont un identifiant stable : on ne les compte pas deux fois. */
export const idDon = (type: TypeDon, paie: Jour): string => `${type}-${paie}`;
// Chaque don, noté ici ou dans « Donner à Dieu », compte une fois au point DON-DIEU du rapport (spec §41).
export function ecrireDon(d: Don): void {
  ecrire(`don:${d.id}`, d);
  refleter(d.id, d);
}
export function supprimerDon(id: string): void {
  effacer(`don:${id}`);
  refleter(id, null);
}
export const ecrireSolde = (s: Solde) => ecrire(`solde:${s.jour}`, s);
export const supprimerSolde = (jour: Jour) => effacer(`solde:${jour}`);

/** Un revenu destiné à un objectif y est mis de côté ; le retirer le retire aussi. */
export function ecrireRevenu(r: Revenu): void {
  ecrire(`rev:${r.id}`, r);
  if (r.objectif) ecrireVersement({ id: `rev-${r.id}`, objectif: r.objectif, jour: r.jour, cents: r.cents });
  else supprimerVersement(`rev-${r.id}`);
}
export function supprimerRevenu(id: string): void {
  supprimerVersement(`rev-${id}`);
  effacer(`rev:${id}`);
}
export const ecrireVirement = (v: Virement) => ecrire(`vir:${v.id}`, v);
export const supprimerVirement = (id: string) => effacer(`vir:${id}`);
