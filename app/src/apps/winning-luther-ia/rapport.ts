// Ce qui va au rapport (spec §42) : « a entendu l'Évangile » compte 1 personne au point EVANG, « a cru » 1 âme au point ÂMES.
// Une seule fois par personne. Les effets (écrire, effacer) sont passés par le dépôt.
import { rangEtape } from './logique.ts';
import type { Comptes, Etape } from './modele.ts';

export interface Effets { ecrire: (point: 'EVANG' | 'ÂMES') => string | null; effacer: (saisie: string) => void }
const PAR_POINT = [['evang', 'evangile', 'EVANG'], ['ames', 'cru', 'ÂMES']] as const;

/** Met les saisies d'accord avec l'étape. Une saisie retirée à la main (null) n'est pas recréée. */
export function accorder(c: Comptes, etape: Etape, effets: Effets): Comptes {
  const suite: Comptes = { ...c };
  for (const [cle, seuil, point] of PAR_POINT) {
    if (rangEtape(etape) >= rangEtape(seuil)) {
      if (suite[cle] !== undefined) continue;
      const id = effets.ecrire(point);
      if (id) suite[cle] = id;
    } else {
      const id = suite[cle];
      if (id) effets.effacer(id);
      delete suite[cle];
    }
  }
  return suite;
}
/** Retire à la main ce qui est au rapport, sans toucher à l'étape. */
export function retirer(c: Comptes, effacer: Effets['effacer']): Comptes {
  const suite: Comptes = { ...c };
  for (const [cle] of PAR_POINT) if (suite[cle]) { effacer(suite[cle]!); suite[cle] = null; }
  return suite;
}
export const points = (c: Comptes) => PAR_POINT.filter(([cle]) => c[cle]).map(([, , p]) => p);
