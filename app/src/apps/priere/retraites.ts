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

/** Les temps du chrono assez longs mais notés sans retraite (ancienne version de l'application, ou objectif créé après). */
export function aCompleter(saisies: { id: string; source: string; occurrence_id: string | null; sous_projet_id?: string | null }[], valeurs: { saisie_id: string; cle: string; valeur_num: number | null }[], cle: string, minutes: number): string[] {
  return saisies.filter((s) => {
    if (s.source !== 'minuteur' || s.occurrence_id || s.sous_projet_id) return false;
    const siennes = valeurs.filter((v) => v.saisie_id === s.id);
    return !siennes.some((v) => v.cle === cle) && siennes.some((v) => v.cle === 'temps' && compteRetraite(Number(v.valeur_num ?? 0), minutes));
  }).map((s) => s.id);
}
