// Les versets du moment de prière (Louis Segond 1910).
export interface Verset { ref: string; texte: string }

export const VERSETS: Verset[] = [
  { ref: 'Jacques 1:5', texte: 'Si quelqu’un d’entre vous manque de sagesse, qu’il la demande à Dieu, qui donne à tous simplement et sans reproche, et elle lui sera donnée.' },
  { ref: 'Matthieu 7:7', texte: 'Demandez, et l’on vous donnera ; cherchez, et vous trouverez ; frappez, et l’on vous ouvrira.' },
  { ref: 'Psaume 37:5', texte: 'Recommande ton sort à l’Éternel, Mets en lui ta confiance, et il agira.' },
  { ref: 'Philippiens 4:6', texte: 'Ne vous inquiétez de rien ; mais en toute chose faites connaître vos besoins à Dieu par des prières et des supplications, avec des actions de grâces.' },
  { ref: 'Matthieu 6:18', texte: 'afin de ne pas montrer aux hommes que tu jeûnes, mais à ton Père qui est là dans le lieu secret ; et ton Père, qui voit dans le secret, te le rendra.' }
];

export const PSAUME_ROMPRE: Verset = { ref: 'Psaume 107:1', texte: 'Louez l’Éternel, car il est bon, Car sa miséricorde dure à toujours !' };

/** Un verset qui change avec le jour et le moment. */
export const versetDu = (jour: string, minutes: number): Verset => {
  const n = Math.floor(Date.parse(`${jour}T12:00:00Z`) / 86_400_000) + (minutes >= 17 * 60 ? 2 : minutes >= 11 * 60 ? 1 : 0);
  return VERSETS[n % VERSETS.length];
};
