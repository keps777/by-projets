<script lang="ts">
  // « Prions l'un pour l'autre » : pour lui, je coche ; pour moi, je note qu'il a prié.
  import { lundiDe } from '@core/dates.ts';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import Rang from '../../composants/Rang.svelte';
  import { noterSaPriere, porter } from '../../depot.ts';
  import type { Sujet } from '../../liens-modele.ts';

  let { liste, pour, onouvrir, court = false }: { liste: Sujet[]; pour: Sujet['pour']; onouvrir: (s: Sujet) => void; /** Sur Aujourd'hui : « Pour lui : … ». */ court?: boolean } = $props();
  const auj = $derived(aujourdhui());
  const aPrie = (s: Sujet) => !!s.luiAPrie && s.luiAPrie >= lundiDe(auj);
</script>

{#each liste as s (s.id)}
  {#if pour === 'eux'}
    <Rang texte={court ? `Pour lui : ${s.texte}` : s.texte} coche={s.porte.includes(auj)} oncoche={() => porter(s.id)} onouvrir={() => onouvrir(s)} />
  {:else}
    <Rang texte={court ? `Pour moi : ${s.texte}` : s.texte} onouvrir={() => onouvrir(s)} etiquette={aPrie(s) ? 'Il a prié ✓' : 'A-t-il prié ?'} onetiquette={() => noterSaPriere(s.id)} />
  {/if}
{/each}
