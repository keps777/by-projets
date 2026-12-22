<script lang="ts">
  // Application « Winning » (spec §29) : gagner des âmes sur le terrain. Une adresse par écran.
  import './winning.css';
  import Aujourdhui from './ecrans/Aujourdhui.svelte';
  import Avec from './ecrans/Avec.svelte';
  import Reponse from './ecrans/Reponse.svelte';
  import Montrer from './ecrans/Montrer.svelte';
  import Offrir from './ecrans/Offrir.svelte';
  import Noter from './ecrans/Noter.svelte';
  import Cahier from './ecrans/Cahier.svelte';
  import Personne from './ecrans/Personne.svelte';
  import Projets from './ecrans/Projets.svelte';
  import Parcours from './ecrans/Parcours.svelte';
  import Entrainement from './ecrans/Entrainement.svelte';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const page = $derived((params.reste ?? '').split('/'));
</script>

<div class="wg">
  {#if page[0] === 'avec'}<Avec />
  {:else if page[0] === 'reponse'}{#key page[1]}<Reponse id={page[1] ?? ''} />{/key}
  {:else if page[0] === 'montrer'}<Montrer />
  {:else if page[0] === 'offrir'}<Offrir />
  {:else if page[0] === 'noter'}{#key page[1]}<Noter id={page[1] || null} />{/key}
  {:else if page[0] === 'cahier'}<Cahier />
  {:else if page[0] === 'personne'}{#key page[1]}<Personne id={page[1] ?? ''} />{/key}
  {:else if page[0] === 'projets'}<Projets />
  {:else if page[0] === 'parcours'}<Parcours />
  {:else if page[0] === 'entrainement'}<Entrainement />
  {:else}<Aujourdhui />{/if}
</div>
