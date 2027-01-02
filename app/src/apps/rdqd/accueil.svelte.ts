// Ce que l'accueil de RDQD lit (spec §21) : le temps de chaque jour, et les objectifs du projet DDEWG dans Luther Life.
// Rien n'est recopié ni écrit : ce sont les saisies et les sous-projets de Luther Life.
import type { MetriqueLigne } from '@core/lignes.ts';
import type { Jour } from '@core/types.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { chronos } from '../../data/chronos.svelte.ts';
import { horloge } from '../../data/temps.svelte.ts';
import { metriquesDe, sousProjetsDe, valeursDuSousProjet } from '../../data/requetes.ts';
import { pointParCode, tempsParJour } from '../commun/donnees.ts';
import type { Objectif } from '../priere/objectifs.ts';
import { CODE, enCours, rencontres } from './etat.svelte.ts';
import { finRetenue } from './suite.ts';
import { tempsDesJours } from './mois.ts';

/** La rencontre en cours, comptée dès maintenant (sauf si son temps a déjà été validé depuis les rapports). */
function enCoursVif(): { jour: Jour; secondes: number } | null {
  const b = enCours.b;
  if (!b) return null;
  const s = b.chrono ? chronos.sessions[b.chrono] : undefined;
  if (b.chrono && !s) return null;
  const fin = s?.fin ?? finRetenue(b.activite, horloge.maintenant).fin;
  return { jour: b.jour, secondes: Math.max(0, Math.round((fin - b.debut) / 1000)) };
}

export const tempsVif = (): Map<Jour, number> => tempsDesJours(tempsParJour(CODE), rencontres(), enCoursVif());

export interface ObjectifSuivi extends Objectif { parJour: Map<Jour, number> }
/** Un sous-projet suivi par sa mesure pilote ; `temps` : son temps « par jour » s'il en a un (l'objectif du jour). */
export interface ObjectifRdqd extends ObjectifSuivi { id: string; nom: string; mesure: 'temps' | 'fois'; temps: ObjectifSuivi | null }

/** Les sous-projets en cours du projet relié au point DDEWG qui mesurent un temps ou des fois. */
export function objectifsRdqd(): ObjectifRdqd[] {
  const projet = pointParCode(CODE)?.projet_id;
  if (!projet) return [];
  const cours = enCoursVif();
  return sousProjetsDe(projet)
    .filter((sp) => sp.statut === 'en_cours' || sp.statut === 'a_valider')
    .flatMap((sp) => {
      const mesures = metriquesDe(sp.id).filter((m) => m.type === 'temps' || m.type === 'fois');
      const pilote = mesures.find((x) => x.id === sp.metrique_pilote_id) ?? mesures.find((x) => x.cible != null) ?? mesures[0];
      if (!pilote) return [];
      const valeurs = valeursDuSousProjet(sp);
      const suivre = (m: MetriqueLigne): ObjectifSuivi => {
        const parJour = new Map<Jour, number>();
        for (const v of valeurs) if (v.cle === m.cle) parJour.set(v.jour, (parJour.get(v.jour) ?? 0) + v.valeur);
        if (cours && m.cle === 'temps') parJour.set(cours.jour, (parJour.get(cours.jour) ?? 0) + cours.secondes);
        return { periode: m.periode_cible, cible: m.cible == null ? null : Number(m.cible), debut: sp.debut, fin: sp.fin, parJour };
      };
      const duJour = mesures.find((x) => x.type === 'temps' && x.periode_cible === 'jour' && x.cible != null);
      return [{ id: sp.id, nom: sp.nom, mesure: pilote.type as 'temps' | 'fois', ...suivre(pilote), temps: duJour ? suivre(duJour) : null }];
    });
}

/** Les objectifs de temps « par jour » de ces sous-projets. */
export const butsDeTemps = (objectifs: ObjectifRdqd[]): ObjectifSuivi[] => objectifs.flatMap((o) => (o.temps ? [o.temps] : []));
