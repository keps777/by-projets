// L'objectif de retraites est un sous-projet de Luther Life, sous le projet relié au point PA (spec §22) :
// une mesure « fois » (le nombre par jour) et le temps qui va avec.
import type { Jour } from '@core/types.ts';
import { metriquesDe, sousProjetsDe, valeursDuSousProjet } from '../../data/requetes.ts';
import { creerSousProjet } from '../../data/actions/projets.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { projetRelie } from './objectifs-ll.svelte.ts';
import { actifLe } from './mois.ts';
import { minutesRetraite, nomMesure, nomRetraites } from './retraites.ts';

export interface Retraites { id: string; nom: string; minutes: number; nombre: number; cle: string; parJour: Map<Jour, number> }

/** L'objectif de retraites actif ce jour-là, ou null. */
export function retraitesDu(jour: Jour): Retraites | null {
  const projet = projetRelie();
  if (!projet) return null;
  for (const sp of sousProjetsDe(projet.id)) {
    if (sp.statut !== 'en_cours' || !actifLe({ periode: 'jour', cible: null, debut: sp.debut, fin: sp.fin }, jour)) continue;
    for (const m of metriquesDe(sp.id)) {
      const minutes = m.type === 'fois' ? minutesRetraite(m.nom) : null;
      if (!minutes || m.cible == null) continue;
      const parJour = new Map<Jour, number>();
      for (const v of valeursDuSousProjet(sp)) if (v.cle === m.cle) parJour.set(v.jour, (parJour.get(v.jour) ?? 0) + v.valeur);
      return { id: sp.id, nom: sp.nom, minutes, nombre: Number(m.cible), cle: m.cle, parJour };
    }
  }
  return null;
}

export function creerRetraites(nombre: number, minutes: number): string | null {
  const projet = projetRelie();
  if (!projet) return null;
  return creerSousProjet({
    projetId: projet.id, nom: nomRetraites(nombre, minutes), debut: aujourdhui(), fin: null, reprisePasse: false, pilotesIndex: [0, 1],
    metriques: [
      { type: 'fois', nom: nomMesure(minutes), unite: 'fois', cible: nombre, periode_cible: 'jour', sens: 'plus', dans_rapport: true, cle: 'fois' },
      { type: 'temps', nom: 'Temps de prière', unite: 'min', cible: nombre * minutes * 60, periode_cible: 'jour', sens: 'plus', dans_rapport: true, cle: 'temps' }
    ]
  });
}
