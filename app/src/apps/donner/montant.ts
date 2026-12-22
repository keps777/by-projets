// Dollars canadiens en cents entiers ; l'affichage est masqué tant qu'on ne le demande pas.
export const MASQUE = '•••• $';

/** « 12,50 », « 1 200 $ » → cents ; null si vide ou illisible. */
export function lireMontant(saisie: string): number | null {
  const s = saisie.replace(/[\s  $]/g, '').replace(',', '.');
  if (!/^(\d+(\.\d{0,2})?|\.\d{1,2})$/.test(s)) return null;
  const cents = Math.round(Number(s) * 100);
  return cents > 0 && Number.isSafeInteger(cents) ? cents : null;
}

export function ecrireMontant(cents: number): string {
  const d = cents % 100 === 0 ? 0 : 2;
  return `${(cents / 100).toLocaleString('fr-CA', { minimumFractionDigits: d, maximumFractionDigits: d })} $`;
}

export const montantVu = (cents: number, voir: boolean): string => (voir ? ecrireMontant(cents) : MASQUE);

/** Valeur à remettre dans un champ. */
export const champMontant = (cents: number | null): string => (cents === null ? '' : String(cents / 100).replace('.', ','));
