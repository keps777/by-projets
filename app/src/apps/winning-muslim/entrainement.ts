// L'entraînement : cinq profils fictifs, ceux des questions les moins sûres d'abord (spec §30).
import type { Scenario } from './contenu/scenarios.ts';
import type { Appris, QuestionId } from './modele.ts';
import { niveau } from './logique.ts';

export const PAR_SEANCE = 5;

/**
 * La question demandée d'abord, puis les moins maîtrisées ; `graine` fait tourner les profils d'un jour à l'autre.
 * Un profil par question avant d'en reprendre un second.
 */
export function choisirScenarios(tous: Scenario[], appris: Appris, graine: number, cible: QuestionId | null = null, n = PAR_SEANCE): Scenario[] {
  const ids = [...new Set(tous.map((s) => s.question))];
  const ordre = ids.map((q, i) => ({ q, i })).sort((a, b) =>
    Number(b.q === cible) - Number(a.q === cible) || niveau(appris, a.q) - niveau(appris, b.q) || ((a.i + graine) % ids.length) - ((b.i + graine) % ids.length));
  const parQuestion = ordre.map(({ q }) => {
    const siens = tous.filter((s) => s.question === q);
    return siens.map((_, i) => siens[(i + graine) % siens.length]);
  });
  const choisis: Scenario[] = [];
  // La question demandée donne ses deux profils au départ.
  if (cible && ordre[0]?.q === cible) choisis.push(...parQuestion.shift()!);
  for (let tour = 0; choisis.length < n && parQuestion.some((l) => l.length > tour); tour++)
    for (const liste of parQuestion) if (liste[tour] && choisis.length < n) choisis.push(liste[tour]);
  return choisis;
}
