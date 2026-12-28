<script lang="ts">
  // « Ensemble » (spec §40) : prier avec d'autres. `params.reste` choisit la vue.
  import '@fontsource-variable/newsreader/opsz.css';
  import '../commun/signet.css';
  import './ensemble.css';
  import Aujourdhui from './ecrans/Aujourdhui.svelte';
  import Porte from './ecrans/Porte.svelte';
  import Personne from './ecrans/Personne.svelte';
  import Direct from './ecrans/Direct.svelte';
  import Ecrire from './ecrans/Ecrire.svelte';
  import Cahier from './ecrans/Cahier.svelte';
  import Projets from './ecrans/Projets.svelte';
  import Projet from './ecrans/Projet.svelte';
  import Exauce from './ecrans/Exauce.svelte';
  import Parcours from './ecrans/Parcours.svelte';
  import { routeur } from '../../routeur.svelte.ts';
  import { ui } from './direct.svelte.ts';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const segments = $derived((params.reste ?? '').split('/'));
  const vue = $derived(segments[0]);
  const id = $derived(segments[1]);

  $effect(() => {
    // L'adresse réelle, pas la vue : après « Amen », on est déjà parti vers le cahier.
    if (!ui.direct && routeur.chemin === '/ensemble/direct') routeur.aller('/ensemble', true);
  });
</script>

<div class="ensemble">
  {#if vue === 'porte'}<Porte />
  {:else if vue === 'personne' && id}{#key id}<Personne {id} />{/key}
  {:else if vue === 'direct' && ui.direct}<Direct />
  {:else if vue === 'ecrire'}{#key `${id}${routeur.recherche}`}<Ecrire {id} />{/key}
  {:else if vue === 'cahier'}<Cahier />
  {:else if vue === 'projets'}<Projets />
  {:else if vue === 'projet' && id}{#key id}<Projet {id} />{/key}
  {:else if vue === 'exauce' && id}{#key id}<Exauce {id} />{/key}
  {:else if vue === 'parcours'}<Parcours />
  {:else}<Aujourdhui />{/if}
</div>
