<script lang="ts">
  // « Prier » (spec §22) : le temps de prière seul. `params.reste` choisit la vue.
  import './priere.css';
  import Accueil from './ecrans/Accueil.svelte';
  import Mouvement from './ecrans/Mouvement.svelte';
  import Psaume from './ecrans/Psaume.svelte';
  import Voix from './ecrans/Voix.svelte';
  import Temps from './ecrans/Temps.svelte';
  import Porter from './ecrans/Porter.svelte';
  import Exauce from './ecrans/Exauce.svelte';
  import Jusquici from './ecrans/Jusquici.svelte';
  import Eux from './ecrans/Eux.svelte';
  import Difficile from './ecrans/Difficile.svelte';
  import Enregistrer from './composants/Enregistrer.svelte';
  import SaisieManuelle from './composants/SaisieManuelle.svelte';
  import Rapide from './composants/Rapide.svelte';
  import { parcoursDe } from './contenu/parcours.ts';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const segments = $derived((params.reste ?? '').split('/'));
  const vue = $derived(segments[0]);
  const parcours = $derived(vue === 'p' ? parcoursDe(segments[1]) : undefined);
  const rang = $derived(parcours ? Math.min(parcours.mouvements.length - 1, Math.max(0, Math.trunc(Number(segments[2])) || 0)) : 0);
</script>

<div class="priere">
{#if parcours}
  {#key `${parcours.id}/${rang}`}<Mouvement {parcours} {rang} />{/key}
{:else if vue === 'temps'}
  <Temps />
{:else if vue === 'psaume'}
  <Psaume jour={segments[1]} />
{:else if vue === 'voix' && segments[1]}
  <Voix jour={segments[1]} />
{:else if vue === 'sujets'}
  {#key segments[1]}<Porter segment={segments[1]} />{/key}
{:else if vue === 'exauce' && segments[1]}
  <Exauce id={segments[1]} />
{:else if vue === 'jusquici'}
  <Jusquici />
{:else if vue === 'eux'}
  <Eux id={segments[1]} />
{:else if vue === 'difficile'}
  <Difficile />
{:else}
  <Accueil />
{/if}

<!-- Les feuilles vivent hors des écrans : elles gardent les couleurs du papier. -->
<div class="signet hors">
  <Enregistrer />
  <SaisieManuelle />
  <Rapide />
</div>
</div>

<style>
  .priere { height: 100%; }
  .hors { position: absolute; width: 0; height: 0; }
</style>
