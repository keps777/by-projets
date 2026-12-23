// Ce qu'il reste à donner : par paie confirmée et sur les autres revenus.
import type { Jour } from '@core/types.ts';
import type { Don, Paie, Revenu } from './types.ts';

const donne = (dons: Don[], f: (d: Don) => boolean) => dons.filter(f).reduce((t, d) => t + d.cents, 0);

export const donnePour = (dons: Don[], type: 'dime' | 'offrande', paie: Jour): number => donne(dons, (d) => d.type === type && d.paie === paie);
export const resteADonner = (du: number, deja: number): number => Math.max(0, du - deja);

export interface Attente {
  cle: string; type: 'dime' | 'offrande'; nom: string; jour: Jour;
  du: number; reste: number; paie: Jour | null; revenu?: string;
}

/** Dîmes et offrandes pas encore données : les paies confirmées (sauf `sauf`) et les autres revenus. */
export function enAttente(paies: Map<Jour, Paie>, revenus: Revenu[], dons: Don[], sauf: Jour | null): Attente[] {
  const l: Attente[] = [];
  for (const p of paies.values()) {
    if (!p.validee || p.jour === sauf) continue;
    for (const [type, nom, du] of [['dime', 'Dîme', p.dime], ['offrande', 'Offrandes', p.offrande]] as const) {
      const reste = resteADonner(du, donnePour(dons, type, p.jour));
      if (reste) l.push({ cle: `${type}-${p.jour}`, type, nom, jour: p.jour, du, reste, paie: p.jour });
    }
  }
  for (const r of revenus) {
    const reste = resteADonner(r.dime, donne(dons, (d) => d.revenu === r.id));
    if (reste) l.push({ cle: `dime-rev-${r.id}`, type: 'dime', nom: `Dîme sur ${r.libelle || 'un autre revenu'}`, jour: r.jour, du: r.dime, reste, paie: null, revenu: r.id });
  }
  return l.sort((a, b) => a.jour.localeCompare(b.jour));
}
