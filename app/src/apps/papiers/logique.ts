// États, ordre, anneau, repères et parcours (spec §28.3). Fonctions pures.
import { ecartJours } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { moinsMois } from './dates.ts';
import type { Papier } from './modele.ts';

export type Etat = 'sans' | 'avenir' | 'alancer' | 'expire';

export const dateALancer = (p: Pick<Papier, 'echeance' | 'delaiMois'>): Jour | null => (p.echeance ? moinsMois(p.echeance, p.delaiMois) : null);

export function etatDe(p: Pick<Papier, 'echeance' | 'delaiMois'>, auj: Jour): Etat {
  if (!p.echeance) return 'sans';
  if (auj > p.echeance) return 'expire';
  return auj >= dateALancer(p)! ? 'alancer' : 'avenir';
}

/** Les plus pressants d'abord (date à lancer) ; les papiers sans échéance à la fin, par nom. */
export function trier<T extends Papier>(papiers: T[]): T[] {
  return [...papiers].sort((a, b) => {
    const x = dateALancer(a), y = dateALancer(b);
    if (x && y) return x.localeCompare(y) || a.echeance!.localeCompare(b.echeance!);
    if (x || y) return x ? -1 : 1;
    return a.nom.localeCompare(b.nom, 'fr');
  });
}

const borne = (n: number) => Math.min(1, Math.max(0, n));

/** Part écoulée de la dernière année avant `jour`. */
export const partDeLAnnee = (jour: Jour, auj: Jour): number => borne(1 - ecartJours(auj, jour) / 365);

export const jours = (n: number): string => (n > 1 ? 'jours' : 'jour');

export interface Anneau { nombre: number; legende: string; part: number }

export function anneau(p: Papier, auj: Jour): Anneau | null {
  const etat = etatDe(p, auj);
  if (etat === 'sans') return null;
  const fin = p.echeance!, debut = dateALancer(p)!;
  if (etat === 'expire') { const n = ecartJours(fin, auj); return { nombre: n, legende: `${jours(n)} depuis l’expiration`, part: 1 }; }
  if (etat === 'alancer') {
    const n = ecartJours(auj, fin);
    return { nombre: n, legende: `${jours(n)} avant l’expiration : lance le renouvellement`, part: borne(ecartJours(debut, auj) / Math.max(1, ecartJours(debut, fin))) };
  }
  const n = ecartJours(auj, debut);
  return { nombre: n, legende: `${jours(n)} pour lancer le renouvellement`, part: partDeLAnnee(debut, auj) };
}

export interface Repere { mois: number; jour: Jour; atteint: boolean }

export const reperes = (echeance: Jour, auj: Jour): Repere[] =>
  [6, 3, 1].map((mois) => { const jour = moinsMois(echeance, mois); return { mois, jour, atteint: auj >= jour }; });

export interface DateDuParcours { id: string; jour: Jour; texte: string; passee: boolean }

export const libelle = (p: Pick<Papier, 'nom' | 'titulaire'>): string => (p.titulaire ? `${p.nom} · ${p.titulaire}` : p.nom);

/** Toutes les dates, dans l'ordre. `passee` : avant aujourd'hui, donc à traiter sans attendre. */
export function parcours(papiers: Papier[], auj: Jour): DateDuParcours[] {
  const dates = papiers.flatMap((p): DateDuParcours[] => {
    if (!p.echeance) return [];
    const debut = dateALancer(p)!;
    const fin = { id: p.id, jour: p.echeance, texte: `${libelle(p)} ${p.echeance < auj ? ': échéance passée' : 'expire'}`, passee: p.echeance < auj };
    return p.echeance < auj ? [fin] : [{ id: p.id, jour: debut, texte: `${libelle(p)} à lancer`, passee: debut < auj }, fin];
  });
  return dates.sort((a, b) => a.jour.localeCompare(b.jour) || a.texte.localeCompare(b.texte, 'fr'));
}
