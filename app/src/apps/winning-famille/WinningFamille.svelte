<script lang="ts">
  // « Winning Famille » (spec §31) : gagner les miens. `params.reste` choisit la vue.
  import './famille.css';
  import Aujourdhui from './ecrans/Aujourdhui.svelte';
  import MaFamille from './ecrans/MaFamille.svelte';
  import Proche from './ecrans/Proche.svelte';
  import Prier from './ecrans/Prier.svelte';
  import Chemins from './ecrans/Chemins.svelte';
  import Chemin from './ecrans/Chemin.svelte';
  import Noter from './ecrans/Noter.svelte';
  import Cahier from './ecrans/Cahier.svelte';
  import Dates from './ecrans/Dates.svelte';
  import Parcours from './ecrans/Parcours.svelte';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const segments = $derived((params.reste ?? '').split('/'));
  const vue = $derived(segments[0]);
  const id = $derived(segments[1] ?? '');
</script>

<div class="famille">
  {#key `${vue}/${id}`}
    {#if vue === 'famille'}<MaFamille />
    {:else if vue === 'proche'}<Proche {id} />
    {:else if vue === 'prier'}<Prier {id} />
    {:else if vue === 'chemins'}<Chemins />
    {:else if vue === 'chemin'}<Chemin {id} />
    {:else if vue === 'noter'}<Noter {id} />
    {:else if vue === 'cahier'}<Cahier />
    {:else if vue === 'dates'}<Dates />
    {:else if vue === 'parcours'}<Parcours />
    {:else}<Aujourdhui />{/if}
  {/key}
</div>
