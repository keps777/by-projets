// L'export en tableur : une ligne par mouvement, « ; » et virgule décimale.
import type { Depense, Don, Enveloppe, Objectif, Paie, Revenu, Versement } from './types.ts';

export interface Exportable {
  depenses: Depense[]; revenus: Revenu[]; dons: Don[]; versements: Versement[];
  paies: Map<string, Paie>; enveloppes: Enveloppe[]; objectifs: Objectif[];
}

const montant = (cents: number) => (cents / 100).toFixed(2).replace('.', ',');

/** Une case : entre guillemets au besoin ; un texte qui ressemble à une formule est neutralisé. */
export function cellule(texte: string): string {
  const t = /^[=+\-@\t\r]/.test(texte) ? `'${texte}` : texte;
  return /[;"\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}

export function versCsv(t: Exportable): string {
  const env = new Map(t.enveloppes.map((e) => [e.id, e.nom]));
  const obj = new Map(t.objectifs.map((o) => [o.id, o.nom]));
  type Ligne = [jour: string, type: string, libelle: string, categorie: string, cents: number];
  const lignes: Ligne[] = [
    ...t.depenses.map((d): Ligne => [d.jour, 'Dépense', d.libelle, env.get(d.env ?? '') ?? '', d.cents]),
    ...t.revenus.map((r): Ligne => [r.jour, 'Autre revenu', r.libelle, env.get(r.env ?? '') ?? obj.get(r.objectif ?? '') ?? '', r.cents]),
    ...t.dons.map((d): Ligne => [d.jour, d.type === 'dime' ? 'Dîme' : d.type === 'offrande' ? 'Offrande' : 'Don', d.libelle, '', d.cents]),
    ...t.versements.map((v): Ligne => [v.jour, v.cents < 0 ? 'Retrait' : 'Mis de côté', '', obj.get(v.objectif) ?? '', v.cents]),
    ...[...t.paies.values()].filter((p) => p.validee).map((p): Ligne => [p.jour, 'Paie', '', '', p.montant])
  ];
  lignes.sort((a, b) => a[0].localeCompare(b[0]));
  return ['Date;Type;Libellé;Catégorie;Montant', ...lignes.map(([j, type, l, c, cents]) => [j, type, cellule(l), cellule(c), montant(cents)].join(';'))].join('\r\n') + '\r\n';
}
