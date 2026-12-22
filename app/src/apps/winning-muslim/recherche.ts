// Chercher une question par un mot, sans tenir compte des accents ni de la casse.
import type { Question } from './contenu/questions.ts';

const nu = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/œ/gi, 'oe').toLowerCase();

export function chercher(mot: string, questions: Question[]): Question[] {
  const mots = nu(mot).split(/[^\p{L}\p{N}]+/u).filter((m) => m.length > 1);
  if (!mots.length) return [];
  return questions.filter((q) => {
    const texte = nu(`${q.titre} ${q.court} ${q.mots}`);
    return mots.some((m) => texte.includes(m));
  });
}
