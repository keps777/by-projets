<script lang="ts">
  // Application « Build disciple » (spec §32) : accompagner jusqu'à ce qu'ils accompagnent.
  import './disciple.css';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { lireTout } from './depot.svelte.ts';
  import Aujourdhui from './ecrans/Aujourdhui.svelte';
  import Lignee from './ecrans/Lignee.svelte';
  import Fiche from './ecrans/Fiche.svelte';
  import Lecons from './ecrans/Lecons.svelte';
  import Rencontre from './ecrans/Rencontre.svelte';
  import Pas from './ecrans/Pas.svelte';
  import Engagements from './ecrans/Engagements.svelte';
  import Projets from './ecrans/Projets.svelte';
  import Cahier from './ecrans/Cahier.svelte';
  import Parcours from './ecrans/Parcours.svelte';

  let { params = {} }: { params?: Record<string, string> } = $props();

  const page = $derived((params.reste ?? '').split('/'));
  const donnees = $derived(lireTout());
  const auj = $derived(aujourdhui());
  const commun = $derived({ donnees, auj });
</script>

{#if page[0] === 'lignee'}
  <Lignee {...commun} />
{:else if page[0] === 'd'}
  {#key page[1]}<Fiche {...commun} id={page[1] ?? ''} />{/key}
{:else if page[0] === 'lecons'}
  <Lecons {...commun} />
{:else if page[0] === 'rencontre'}
  {#key page[1]}<Rencontre {...commun} id={page[1] ?? ''} />{/key}
{:else if page[0] === 'pas'}
  {#key page[1]}<Pas {...commun} id={page[1] ?? ''} />{/key}
{:else if page[0] === 'engagements'}
  <Engagements {...commun} />
{:else if page[0] === 'projets'}
  <Projets {...commun} />
{:else if page[0] === 'cahier'}
  <Cahier {...commun} />
{:else if page[0] === 'parcours'}
  <Parcours {...commun} />
{:else}
  <Aujourdhui {...commun} />
{/if}
