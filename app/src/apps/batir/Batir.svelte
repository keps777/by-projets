<script lang="ts">
  // « Bâtir » (spec §36) : bâtir ma relation avec une personne. `params.reste` choisit l'onglet.
  import './batir.css';
  import Aujourdhui from './ecrans/Aujourdhui.svelte';
  import Connaitre from './ecrans/Connaitre.svelte';
  import Promesses from './ecrans/Promesses.svelte';
  import Moments from './ecrans/Moments.svelte';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const vue = $derived((params.reste ?? '').split('/')[0]);
</script>

<div class="batir">
  {#if vue === 'connaitre'}<Connaitre />
  {:else if vue === 'promesses'}<Promesses />
  {:else if vue === 'moments'}<Moments />
  {:else}<Aujourdhui />{/if}
</div>
