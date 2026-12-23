// Le rythme de la paie : une tous les 14 jours, à partir d'une date connue (passée ou à venir).
import { ajouterJours, ecartJours, jourSemaine } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';

export const DUREE = 14;

export interface Periode { debut: Jour; fin: Jour; suivante: Jour }

export function periodeDe(ref: Jour, jour: Jour): Periode {
  const debut = ajouterJours(ref, Math.floor(ecartJours(ref, jour) / DUREE) * DUREE);
  return { debut, fin: ajouterJours(debut, DUREE - 1), suivante: ajouterJours(debut, DUREE) };
}

/** Sans paie connue : les 14 derniers jours (pour noter des dépenses dès le début). */
export const periodeLibre = (jour: Jour): Periode => ({ debut: ajouterJours(jour, -(DUREE - 1)), fin: jour, suivante: ajouterJours(jour, 1) });

/** Première paie le jour donné ou après. */
export function paieDepuis(ref: Jour, jour: Jour): Jour {
  const p = periodeDe(ref, jour);
  return p.debut === jour ? jour : p.suivante;
}

/** Les jours de paie entre `de` et `a`, bornes comprises. */
export function paiesEntre(ref: Jour, de: Jour, a: Jour): Jour[] {
  const jours: Jour[] = [];
  for (let j = paieDepuis(ref, de); j <= a; j = ajouterJours(j, DUREE)) jours.push(j);
  return jours;
}

/** La banque verse parfois avant la date (jour férié) : on peut alors confirmer la prochaine paie, 4 jours avant au plus. */
export const arriveeEnAvance = (jour: Jour, suivante: Jour): boolean => jour >= ajouterJours(suivante, -4);

/** La première paie pas encore mise de côté, selon ce qui est déjà confirmé (ou entamé) et confirmé en avance. */
export function premiereAVenir(p: Periode, faite: boolean, suivanteFaite: boolean): Jour {
  if (!faite) return p.debut;
  return suivanteFaite ? ajouterJours(p.suivante, DUREE) : p.suivante;
}

/** Le dimanche du don : le jour même si la paie tombe un dimanche, sinon le suivant. */
export const dimancheSuivant = (jour: Jour): Jour => ajouterJours(jour, 6 - jourSemaine(jour));
