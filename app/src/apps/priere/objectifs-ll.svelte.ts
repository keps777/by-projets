// Les objectifs de temps sont de vrais sous-projets de Luther Life (spec §22) : ceux du projet relié au point PA
// qui mesurent un temps. Rien n'est recopié : la même saisie les nourrit, ici et dans Luther Life.
import { lundiDe, moisDe, premierDuMois } from '@core/dates.ts';
import type { Jour, PeriodeCible } from '@core/types.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { metriquesDe, sousProjetsDe, valeursDuSousProjet } from '../../data/requetes.ts';
import { archiverSousProjet, creerSousProjet, modifierMetrique, renommerSousProjet } from '../../data/actions/projets.ts';
import { pointParCode } from '../commun/donnees.ts';
import { CODE, parJourVif } from './magasin.svelte.ts';
import type { Objectif } from './objectifs.ts';
import { duree } from './logique.ts';

export interface ObjectifSuivi extends Objectif { id: string; nom: string; metrique: string; parJour: Map<Jour, number> }

export const projetRelie = () => {
  const id = pointParCode(CODE)?.projet_id;
  return id ? magasin.lignes.projets.find((p) => p.id === id) : undefined;
};

export function objectifs(): ObjectifSuivi[] {
  const projet = projetRelie();
  if (!projet) return [];
  const rang: PeriodeCible[] = ['jour', 'semaine', 'mois', 'total'];
  return sousProjetsDe(projet.id)
    .filter((sp) => sp.statut === 'en_cours' || sp.statut === 'a_valider')
    .flatMap((sp) => {
      const temps = metriquesDe(sp.id).filter((m) => m.type === 'temps');
      const m = temps.find((x) => x.id === sp.metrique_pilote_id) ?? temps.find((x) => x.cible != null) ?? temps[0];
      if (!m) return [];
      const base = new Map<Jour, number>();
      for (const v of valeursDuSousProjet(sp)) if (v.cle === m.cle) base.set(v.jour, (base.get(v.jour) ?? 0) + v.valeur);
      return [{ id: sp.id, nom: sp.nom, metrique: m.id, periode: m.periode_cible, cible: m.cible == null ? null : Number(m.cible), debut: sp.debut, fin: sp.fin, parJour: m.cle === 'temps' ? parJourVif(base) : base }];
    })
    .sort((a, b) => rang.indexOf(a.periode) - rang.indexOf(b.periode) || a.nom.localeCompare(b.nom));
}

export const NOMS_PERIODES: Record<PeriodeCible, string> = { jour: 'par jour', semaine: 'par semaine', mois: 'par mois', total: 'au total' };
export const nomPropose = (periode: PeriodeCible, secondes: number): string => `Prier ${duree(secondes)} ${NOMS_PERIODES[periode]}`;

export interface Voulu { nom: string; periode: PeriodeCible; cible: number; fin: Jour | null }

/** Le premier jour qui compte : la période en cours en entier (ce qui est déjà prié cette semaine ou ce mois est repris). */
function debutDe(periode: PeriodeCible): Jour {
  const auj = aujourdhui();
  return periode === 'semaine' ? lundiDe(auj) : periode === 'mois' ? premierDuMois(moisDe(auj)) : auj;
}

export function creerObjectif(v: Voulu): string | null {
  const projet = projetRelie();
  if (!projet || v.cible <= 0) return null;
  return creerSousProjet({
    projetId: projet.id, nom: v.nom.trim() || nomPropose(v.periode, v.cible), debut: debutDe(v.periode), fin: v.periode === 'total' ? v.fin : null, reprisePasse: true,
    metriques: [{ type: 'temps', nom: 'Temps de prière', unite: 'min', cible: v.cible, periode_cible: v.periode, sens: 'plus', dans_rapport: true, cle: 'temps' }]
  });
}

export function modifierObjectif(o: ObjectifSuivi, v: Voulu): void {
  renommerSousProjet(o.id, v.nom.trim() || nomPropose(v.periode, v.cible));
  modifierMetrique(o.metrique, { cible: v.cible, periode_cible: v.periode });
  if (v.periode !== o.periode) magasin.ecrire('sous_projets', { id: o.id, debut: debutDe(v.periode), fin: v.periode === 'total' ? v.fin : null });
  else if (v.periode === 'total') magasin.ecrire('sous_projets', { id: o.id, fin: v.fin });
}

export const archiverObjectif = (id: string): void => archiverSousProjet(id);
