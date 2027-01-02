<script lang="ts">
  // Le mois : le temps de chaque jour au calendrier, puis la complétude de chaque projet sur ce mois.
  import { moisDe, premierDuMois } from '@core/dates.ts';
  import type { Jour, Mois } from '@core/types.ts';
  import Calendrier from '../../commun/accueil/Calendrier.svelte';
  import CompletionMois from './CompletionMois.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { parJourVif } from '../magasin.svelte.ts';
  import { objectifs } from '../objectifs-ll.svelte.ts';
  import { bilanMois, butDuJour, caseJour, dureeCourte, joursPries } from '../mois.ts';
  import { duree } from '../logique.ts';
  import { jourCourt } from '../etat.svelte.ts';

  const jour = $derived(aujourdhui());
  const temps = $derived(parJourVif());
  const suivis = $derived(objectifs());
  const bilan = (mois: Mois) => bilanMois(temps, mois, jour);
  /** La légende ne se dit que si un jour du mois montré a un objectif. */
  function avecBut(mois: Mois): boolean {
    return suivis.some((o) => o.periode === 'jour' && !!o.cible && moisDe(o.debut) <= mois && (!o.fin || o.fin >= premierDuMois(mois)));
  }
  function caseDe(j: Jour) {
    const c = caseJour(temps, j, butDuJour(suivis, j));
    return { niveau: c.niveau, part: c.part, texte: dureeCourte(c.secondes), href: `/priere/journee/${j}`,
      aria: `${jourCourt(j)} : ${duree(c.secondes)}${c.part === null ? '' : c.niveau === 'plein' ? ', objectif atteint' : ', objectif pas atteint'}` };
  }
</script>

<Calendrier auj={jour} total={(m) => duree(bilan(m).secondes)} detail={(m) => `${joursPries(bilan(m).jours)} sur ${bilan(m).sur}`} {caseDe}
  legende={(m) => (avecBut(m) ? 'Case pleine : objectif du jour atteint.' : '')}>
  {#snippet children(mois, nom)}<CompletionMois {mois} {nom} {temps} />{/snippet}
</Calendrier>
