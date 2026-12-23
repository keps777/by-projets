// L'état d'un objectif en une phrase.
import { dollars } from './logique/argent.ts';
import { moisAnnee } from './logique/dates.ts';
import type { Projection } from './logique/objectifs.ts';

export function phraseObjectif(p: Projection): string {
  if (p.etat === 'atteint') return 'Atteint ✓';
  if (p.etat === 'echu') return 'Échéance passée : choisis une nouvelle date';
  if (p.etat === 'heure') return `À l’heure · prêt en ${moisAnnee(p.pret!)}`;
  const retard = p.moisRetard ? `En retard de ${p.moisRetard} mois (${moisAnnee(p.pret!)})` : p.pret ? 'En retard' : 'En retard · rien de prévu par paie';
  return p.supplement ? `${retard} · +${dollars(p.supplement)} par paie pour y arriver` : retard;
}
