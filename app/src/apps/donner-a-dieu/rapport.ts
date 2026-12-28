// Le point DON-DIEU du rapport (spec §41) : chaque don de Finances y compte une fois, au jour où il est donné.
// Un registre par don dit ce qui est déjà compté ; les identifiants de saisie sont stables (pas de double entre appareils).
import { idSaisieValeur, uuidDeterministe } from '@core/ids.ts';
import type { Jour } from '@core/types.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { PREFIXES, ecrireFiche, fiches, lireFiche, pointParCode, supprimerFiche } from '../commun/donnees.ts';
import type { Don } from '../finances/logique/types.ts';

export const CODE = 'DON-DIEU';
const P = `${PREFIXES.offrir}rapport:`;
/** Montant compté par jour, en cents. */
export type Parts = Record<Jour, number>;
interface Registre { parts: Parts }

/** Ce qui doit être compté : un complément s'ajoute à son jour ; une baisse ou une correction remplace tout. */
export function repartir(avant: Parts, cents: number, jour: Jour): Parts {
  const autres = Object.entries(avant).filter(([j]) => j !== jour);
  const somme = autres.reduce((t, [, c]) => t + c, 0);
  if (somme > cents) return { [jour]: cents };
  return { ...Object.fromEntries(autres), ...(cents > somme ? { [jour]: cents - somme } : {}) };
}

export const idSaisieDon = (don: string, jour: Jour): string => uuidDeterministe(`don-dieu:${don}:${jour}`);

function retirer(don: string, jour: Jour): void {
  const sid = idSaisieDon(don, jour);
  magasin.supprimer('saisie_valeurs', magasin.lignes.saisie_valeurs.filter((v) => v.saisie_id === sid).map((v) => v.id));
  magasin.supprimer('saisies', sid);
}

function poser(don: string, jour: Jour, cents: number, projet: string, cle: string): void {
  const sid = idSaisieDon(don, jour);
  const valeur = (c: string, num: number) => ({ id: idSaisieValeur(sid, c), saisie_id: sid, cle: c, valeur_num: num, valeur_txt: null, detail: null });
  const ops: Parameters<typeof magasin.ecrireLot>[0] = [
    ['saisies', { id: sid, projet_id: projet, occurrence_id: null, jour, source: 'minuteur', note: null, approx: false }],
    ['saisie_valeurs', valeur('oui_non', 1)],
    ['saisie_valeurs', valeur(cle, cents)]
  ];
  // Un don annulé puis refait le même jour reprend les mêmes lignes.
  magasin.ecrireLot(ops, new Set(ops.map(([, b]) => b.id)));
}

/** Met le rapport d'accord avec ce don (`null` : le don n'existe plus). Sans effet si tout est déjà compté. */
export function refleter(id: string, don: Don | null): void {
  const avant = lireFiche<Registre>(P + id)?.parts ?? {};
  const apres = don && don.cents > 0 ? repartir(avant, don.cents, don.jour) : {};
  const jours = [...new Set([...Object.keys(avant), ...Object.keys(apres)])].filter((j) => avant[j] !== apres[j]);
  if (!jours.length) return;
  const point = pointParCode(CODE);
  // Sans point DON-DIEU, rien à ajouter (on pourra le faire plus tard) ; retirer reste possible.
  if (Object.keys(apres).length && !point?.projet_id) return;
  const cle = point?.mesures?.find((m) => m.cle.startsWith('montant'))?.cle ?? 'montant:montantdonne';
  for (const j of jours) {
    if (apres[j] === undefined) retirer(id, j);
    else poser(id, j, apres[j], point!.projet_id!, cle);
  }
  if (Object.keys(apres).length) ecrireFiche<Registre>(P + id, { parts: apres });
  else supprimerFiche(P + id);
}

/** Oublie ce qui a été compté pour un don, avant de le corriger. */
export const oublier = (id: string): void => refleter(id, null);

/** Reprend les dons notés avant ou ailleurs, et retire ceux qui n'existent plus. */
export function accorder(dons: Don[]): void {
  const comptes = new Map(fiches<Registre>(P).map((f) => [f.etiquette.slice(P.length), f.valeur.parts]));
  for (const d of dons) {
    const total = Object.values(comptes.get(d.id) ?? {}).reduce((t, c) => t + c, 0);
    if (total !== d.cents) refleter(d.id, d);
    comptes.delete(d.id);
  }
  for (const id of comptes.keys()) refleter(id, null);
}
