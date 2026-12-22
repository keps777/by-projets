import { ISOLES } from './contenu/refs.ts';
import { texteDe } from './versets.ts';

/** « car sa bonté demeure à toujours ! » : la fin du verset du Psaume 136, telle qu'elle est dans le texte. */
export const refrain = `${texteDe(ISOLES.refrain).split(';').pop()!.trim().replace(/\.$/, '')} !`;
