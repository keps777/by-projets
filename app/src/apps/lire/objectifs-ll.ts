// Les sous-projets de Luther Life du projet relié au point CL (spec §23) : lus tels quels, rien n'est recopié.
// À appeler dans $derived : la lecture suit le magasin.
import { metriquesPilotes } from '@core/progression.ts';
import type { Jour, Mois, PeriodeCible, TypeMetrique } from '@core/types.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { enMetrique, metriquesDe, progressionSousProjet, sousProjetsDe, valeursDuSousProjet } from '../../data/requetes.ts';
import { pointParCode } from '../commun/donnees.ts';
import { CODE } from './depot.ts';
import type { Mesure } from './mois.ts';

export interface ObjectifLecture {
  id: string; nom: string; href: string;
  /** null : sous-projet sans métrique qui se compte. */
  type: TypeMetrique | null; unite: string; mesure: Mesure | null;
  periode: PeriodeCible; cible: number | null; debut: Jour; fin: Jour | null;
  parJour: Map<Jour, number>;
  /** La complétude sur un mois, comme Luther Life la calcule (arrondie vers le bas). */
  auMois: (mois: Mois, auj: Jour) => { pct: number | null; cible: number | null };
}

export function objectifsLecture(chrono: { jour: Jour; secondes: number } | null = null): ObjectifLecture[] {
  const id = pointParCode(CODE)?.projet_id;
  if (!id || !magasin.lignes.projets.some((p) => p.id === id)) return [];
  return sousProjetsDe(id)
    .filter((sp) => sp.statut === 'en_cours' || sp.statut === 'a_valider')
    .map((sp) => {
      const metriques = metriquesDe(sp.id).map(enMetrique);
      const m = metriquesPilotes(metriques, sp.metriques_pilotes, sp.metrique_pilote_id)[0] ?? metriques.find((x) => ['temps', 'nombre', 'fois', 'oui_non'].includes(x.type));
      const parJour = new Map<Jour, number>();
      for (const v of valeursDuSousProjet(sp)) if (v.cle === m?.cle) parJour.set(v.jour, (parJour.get(v.jour) ?? 0) + v.valeur);
      if (chrono && m?.cle === 'temps') parJour.set(chrono.jour, (parJour.get(chrono.jour) ?? 0) + chrono.secondes);
      const mesure: Mesure | null = m?.type === 'temps' ? 'temps' : m?.cle === 'nombre:pages' ? 'pages' : null;
      return {
        id: sp.id, nom: sp.nom, href: `/projets/sous-projet/${sp.id}`,
        type: m?.type ?? null, unite: m?.unite ?? '', mesure,
        periode: m?.periode ?? 'total', cible: m?.cible == null ? null : Number(m.cible), debut: sp.debut, fin: sp.fin, parJour,
        auMois: (mois: Mois, auj: Jour) => {
          const p = progressionSousProjet(sp, mois, auj).progression;
          return { pct: p?.ratio == null ? null : Math.max(0, Math.min(100, Math.floor(p.ratio * 100 + 1e-9))), cible: p?.cible ?? null };
        }
      } satisfies ObjectifLecture;
    })
    .sort((a, b) => a.nom.localeCompare(b.nom));
}
