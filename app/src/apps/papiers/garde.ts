// Garde-fou de la §28.1 : aucun numéro de document dans un champ libre (les fiches ne sont pas chiffrées).
const DATES = /\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}[/.]\d{1,2}[/.]\d{2,4}\b/g;
/** 7 chiffres ou plus (espaces, points ou tirets permis), ou des lettres suivies de 5 chiffres ou plus. */
const NUMERO = /(?:\d[ .-]?){6,}\d|\b[a-z]{1,5}[ -]?(?:\d[ -]?){4,}\d/i;

export const ressembleAUnNumero = (texte: string): boolean => NUMERO.test(texte.replace(DATES, ' | '));

export const REFUS = 'Cela ressemble à un numéro de document. Ici, aucun numéro : il reste sur l’original.';
