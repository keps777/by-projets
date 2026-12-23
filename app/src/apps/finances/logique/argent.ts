// L'argent : des cents entiers, jamais de nombres à virgule dans les calculs ni dans les données.

const MAXIMUM = 999_999_999; // 9 999 999,99 $
const FINE = '\u202f';
const INSECABLE = '\u00a0';

/** « 1 250,50 », « 12.5 $ » → cents ; null si ce n'est pas un montant positif ou nul. */
export function lireMontant(texte: string): number | null {
  const net = texte.replace(/[\s$]/g, '').replace(',', '.');
  const m = /^(\d*)(?:\.(\d{0,2}))?$/.exec(net);
  if (!m || (!m[1] && !m[2])) return null;
  const cents = Number(m[1] || 0) * 100 + Number((m[2] ?? '').padEnd(2, '0'));
  return cents <= MAXIMUM ? cents : null;
}

// « Masquer les montants » : la page fournit la réponse (réactive) ; les champs et l'export ne sont jamais voilés.
let voile: () => boolean = () => false;
export const definirVoile = (f: () => boolean): void => { voile = f; };
export const VOILE = '•••';

/** Le nombre seul, toujours en clair : « 1 250 », « 12,50 », « −5 ». */
export function clair(cents: number): string {
  const c = Math.abs(Math.round(cents));
  const entier = String(Math.floor(c / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, FINE);
  const reste = c % 100;
  return (cents < 0 && c > 0 ? '−' : '') + entier + (reste ? ',' + String(reste).padStart(2, '0') : '');
}

export const chiffres = (cents: number): string => (voile() ? VOILE : clair(cents));

export const dollars = (cents: number): string => chiffres(cents) + INSECABLE + '$';

/** Au dollar inférieur ce qui reste à dépenser ; un dépassement reste exact (jamais grossi). */
export const auDollar = (cents: number): number => (cents < 0 ? cents : Math.floor(cents / 100) * 100);

/** Pour les graphiques : « 850 », « 5,7 k ». */
export function court(cents: number): string {
  if (voile()) return VOILE;
  const d = cents / 100;
  if (Math.abs(d) < 1000) return String(Math.round(d));
  return String(Math.round(d / 100) / 10).replace('.', ',') + INSECABLE + 'k';
}

/** Valeur à remettre dans un champ de saisie. */
export const champ = (cents: number): string => (cents ? clair(cents).replace(/\u202f/g, ' ') : '');

/** Aucun numéro de compte ni de carte : un libellé avec 6 chiffres ou plus à la suite est refusé. */
export const libelleSur = (texte: string): boolean => !/\d(?:[\s.\-]?\d){5,}/.test(texte);
export const REFUS_NUMERO = 'Pas de numéro de compte ou de carte ici.';
