// Les retraites de prière du jour, en fonctions pures (spec §22) : « 10 retraites de 15 min par jour ».
// Dans Luther Life, c'est un sous-projet avec une mesure « fois » nommée « Retraites de N min ».

/** Les minutes d'une retraite, lues dans le nom de la mesure ; null si ce n'est pas une mesure de retraites. */
export function minutesRetraite(nom: string): number | null {
  const m = /retraites?\s+de\s+(\d+)\s*min/i.exec(nom);
  return m && Number(m[1]) > 0 ? Number(m[1]) : null;
}

/** Un temps de prière compte une retraite s'il en a la durée (à 30 s près). Un temps plus long n'en compte qu'une. */
export const compteRetraite = (secondes: number, minutes: number): boolean => secondes >= minutes * 60 - 30;

/** Ce qui reste à la retraite en cours, en secondes. */
export const resteRetraite = (secondes: number, minutes: number): number => Math.max(0, minutes * 60 - secondes);

export const nomMesure = (minutes: number): string => `Retraites de ${minutes} min`;
export const nomRetraites = (nombre: number, minutes: number): string => `${nombre} retraites de ${minutes} min par jour`;
export const diteRetraites = (n: number, sur: number): string => `${n} ${n > 1 ? 'retraites' : 'retraite'} sur ${sur}`;
