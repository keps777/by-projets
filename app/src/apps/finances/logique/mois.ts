// Le mois face au mois précédent, et la recherche dans l'historique.
import type { Depense, Don, Enveloppe, MoisCle, Revenu, Versement } from './types.ts';

export interface LigneMois { id: string; nom: string; avant: number; apres: number }
export interface BilanMois { depenses: LigneMois; enveloppes: LigneMois[]; donne: LigneMois; misDeCote: LigneMois; revenus: LigneMois }

export function moisAvant(m: MoisCle): MoisCle {
  const a = Number(m.slice(0, 4)), n = Number(m.slice(5, 7));
  return n === 1 ? `${a - 1}-12` : `${a}-${String(n - 1).padStart(2, '0')}`;
}
export function moisApres(m: MoisCle): MoisCle {
  const a = Number(m.slice(0, 4)), n = Number(m.slice(5, 7));
  return n === 12 ? `${a + 1}-01` : `${a}-${String(n + 1).padStart(2, '0')}`;
}

export interface Mouvements { depenses: Depense[]; dons: Don[]; versements: Versement[]; revenus: Revenu[]; enveloppes: Enveloppe[] }

export function bilanDuMois(m: MoisCle, t: Mouvements): BilanMois {
  const avant = moisAvant(m);
  const ligne = (id: string, nom: string, l: { jour: string; cents: number }[]): LigneMois => {
    const total = (mois: string) => l.filter((x) => x.jour.startsWith(mois)).reduce((s, x) => s + x.cents, 0);
    return { id, nom, avant: total(avant), apres: total(m) };
  };
  const connues = new Set(t.enveloppes.map((e) => e.id));
  const enveloppes = [
    ...t.enveloppes.map((e) => ligne(e.id, e.nom, t.depenses.filter((d) => d.env === e.id))),
    ligne('', 'Sans enveloppe', t.depenses.filter((d) => !d.env || !connues.has(d.env)))
  ].filter((l) => l.avant || l.apres);
  return {
    depenses: ligne('depenses', 'Dépensé', t.depenses), enveloppes,
    donne: ligne('donne', 'Donné', t.dons), misDeCote: ligne('mis', 'Mis de côté', t.versements), revenus: ligne('revenus', 'Autres revenus', t.revenus)
  };
}

export interface Filtre { texte: string; env: string | null; mois: MoisCle | '' }

const simple = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

/** Recherche sans accents dans le libellé et l'enveloppe ; « 12,50 » cherche le montant exact. */
export function filtrer(depenses: Depense[], f: Filtre, noms: Map<string, string>): Depense[] {
  const q = simple(f.texte);
  const montant = /^\d+([.,]\d{0,2})?$/.test(q) ? Math.round(Number(q.replace(',', '.')) * 100) : null;
  return depenses.filter((d) =>
    (!f.mois || d.jour.startsWith(f.mois)) && (f.env === null || d.env === f.env)
    && (!q || d.cents === montant || simple(`${d.libelle} ${noms.get(d.env ?? '') ?? 'Sans enveloppe'}`).includes(q)));
}
