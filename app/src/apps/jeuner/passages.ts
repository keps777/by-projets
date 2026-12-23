// Des passages sur la prière et le jeûne, pris dans les textes intégrés (spec §19, §26). Aucun texte recopié.
// Numéros de livre : ceux de la Bible intégrée (0 = Genèse). Pas de récit de jeûne extrême (40 jours, sans boire).
export interface Passage { livre: number; ref: string; chapitre: number; de: number; a: number; titre: string }

export const PASSAGES: Passage[] = [
  { livre: 39, ref: 'Matthieu 6:1-18', chapitre: 6, de: 1, a: 18, titre: 'Prier et jeûner en secret' },
  { livre: 22, ref: 'Ésaïe 58:1-12', chapitre: 58, de: 1, a: 12, titre: 'Le jeûne que Dieu aime' },
  { livre: 41, ref: 'Luc 11:1-13', chapitre: 11, de: 1, a: 13, titre: 'Apprends-nous à prier' },
  { livre: 49, ref: 'Philippiens 4:4-9', chapitre: 4, de: 4, a: 9, titre: 'La paix à la place de l’inquiétude' },
  { livre: 18, ref: 'Psaume 63', chapitre: 63, de: 1, a: 12, titre: 'Avoir soif de Dieu' },
  { livre: 28, ref: 'Joël 2:12-17', chapitre: 2, de: 12, a: 17, titre: 'Revenir à Dieu' },
  { livre: 15, ref: 'Néhémie 1', chapitre: 1, de: 1, a: 11, titre: 'Porter les siens dans la prière' },
  { livre: 26, ref: 'Daniel 9:1-19', chapitre: 9, de: 1, a: 19, titre: 'Demander avec humilité' },
  { livre: 43, ref: 'Actes 13:1-3', chapitre: 13, de: 1, a: 3, titre: 'Écouter avant d’envoyer' }
];

export interface VersetLu { n: number; texte: string }
/** Les versets d'un passage, à partir des chapitres d'un livre. Les marques de mise en forme sont ôtées. */
export function extraire(chapitres: string[][], p: Passage): VersetLu[] {
  return (chapitres[p.chapitre - 1] ?? []).slice(p.de - 1, p.a).map((t, i) => ({ n: p.de + i, texte: t.replace(/\*/g, '').trim() }));
}
