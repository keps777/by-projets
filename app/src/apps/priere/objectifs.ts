// Les objectifs de temps et le coup d'œil de l'accueil, en fonctions pures (spec §22).
import { ajouterJours, dernierDuMois, ecartJours, lundiDe, maxJour, minJour, moisDe, premierDuMois } from '@core/dates.ts';
import type { Jour, PeriodeCible } from '@core/types.ts';

export interface Objectif { periode: PeriodeCible; /** Secondes ; null : sans objectif chiffré. */ cible: number | null; debut: Jour; fin: Jour | null }

export interface Avancement {
  fait: number;
  /** De 0 à 1, pour la barre ; null sans cible. */
  part: number | null;
  reste: number;
  /** Secondes par jour pour y arriver (semaine, mois, total daté) ; sinon null. */
  parJour: number | null;
  joursRestants: number;
  /** La date de fin est passée. */
  clos: boolean;
}

/** Les jours qui comptent maintenant : la période en cours, dans les bornes de l'objectif. */
export function fenetre(o: Objectif, auj: Jour): { de: Jour; a: Jour | null } {
  if (o.periode === 'total') return { de: o.debut, a: o.fin };
  const [de, a] = o.periode === 'jour' ? [auj, auj]
    : o.periode === 'semaine' ? [lundiDe(auj), ajouterJours(lundiDe(auj), 6)]
      : [premierDuMois(moisDe(auj)), dernierDuMois(moisDe(auj))];
  return { de: maxJour(de, o.debut), a: o.fin ? minJour(a, o.fin) : a };
}

export function avancement(o: Objectif, parJour: ReadonlyMap<Jour, number>, auj: Jour): Avancement {
  const { de, a } = fenetre(o, auj);
  const fait = [...parJour].reduce((t, [j, s]) => (j >= de && (!a || j <= a) ? t + s : t), 0);
  const clos = !!o.fin && auj > o.fin;
  const joursRestants = a && !clos ? ecartJours(maxJour(auj, de), a) + 1 : 0;
  const reste = Math.max(0, (o.cible ?? 0) - fait);
  return {
    fait, reste, joursRestants, clos,
    part: o.cible ? Math.min(1, fait / o.cible) : null,
    parJour: o.periode !== 'jour' && reste > 0 && joursRestants > 0 ? reste / joursRestants : null
  };
}

export const somme = (parJour: ReadonlyMap<Jour, number>, de: Jour, a: Jour): number =>
  [...parJour].reduce((t, [j, s]) => (j >= de && j <= a ? t + s : t), 0);

/** Aujourd'hui, la semaine depuis lundi, le mois depuis le 1er, et les sept derniers jours. */
export function coupDOeil(parJour: ReadonlyMap<Jour, number>, auj: Jour) {
  return {
    jour: parJour.get(auj) ?? 0,
    semaine: somme(parJour, lundiDe(auj), auj),
    mois: somme(parJour, premierDuMois(moisDe(auj)), auj),
    sept: Array.from({ length: 7 }, (_, i) => {
      const jour = ajouterJours(auj, i - 6);
      return { jour, secondes: parJour.get(jour) ?? 0 };
    })
  };
}
