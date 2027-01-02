<script lang="ts">
  // La complétude de chaque projet de prière sur un mois : pourcentage, barre, fait sur cible.
  import type { Jour, Mois } from '@core/types.ts';
  import Completude from '../../commun/accueil/Completude.svelte';
  import type { LigneMois } from '../../commun/accueil/mois.ts';
  import { projets } from '../magasin.svelte.ts';
  import { objectifs } from '../objectifs-ll.svelte.ts';
  import { completionDefi, completionTemps, joursPries, type Completion } from '../mois.ts';
  import { duree } from '../logique.ts';

  let { mois, nom, temps }: { mois: Mois; /** « janvier » */ nom: string; /** Le temps prié par jour, toutes sources. */ temps: Map<Jour, number> } = $props();

  function ligneTemps(c: Completion): string {
    return c.cible ? `${duree(c.fait)} sur ${duree(c.cible)}` : `${duree(c.fait)} ce mois · pas de cible au mois`;
  }

  const lignes = $derived<LigneMois[]>([
    ...objectifs().flatMap((o) => {
      // Sans cible au mois, on dit le temps prié pendant l'objectif.
      const c = completionTemps(o, o.cible ? o.parJour : temps, mois);
      return c ? [{ id: o.id, href: '/priere/projets', nom: o.nom, pct: c.pct, detail: ligneTemps(c) }] : [];
    }),
    ...projets().flatMap((p) => {
      const c = completionDefi(p, mois);
      return c ? [{ id: p.id, href: `/priere/projet/${p.id}`, nom: p.nom, pct: c.pct, detail: `${joursPries(c.fait)} sur ${c.cible}` }] : [];
    })
  ]);
</script>

<Completude {nom} {lignes} vide="Aucun projet de prière en {nom}." />
