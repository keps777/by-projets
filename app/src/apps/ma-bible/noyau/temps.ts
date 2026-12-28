// Le temps de lecture (spec §38) : compté seulement quand on lit vraiment, et jamais deux fois. Pur.
export const INACTIF_MS = 4 * 60_000, PAS_MAX_MS = 15_000, ECRITURE_MIN_S = 20, PROLONGE_MS = 15 * 60_000;

export interface Regard { visible: boolean; /** Dernier toucher ou défilement. */ activite: number; /** Le temps est déjà compté ailleurs. */ ailleurs: boolean }

/** Millisecondes à ajouter entre deux battements (un long sommeil de l'appareil n'est pas compté). */
export function battement(avant: number, maintenant: number, r: Regard): number {
  if (!r.visible || r.ailleurs || maintenant - r.activite > INACTIF_MS) return 0;
  return Math.max(0, Math.min(PAS_MAX_MS, maintenant - avant));
}
