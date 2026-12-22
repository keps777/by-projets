<script lang="ts">
  // « Mes papiers » : les documents et leurs échéances (spec §28). Le sous-chemin choisit la page.
  import './papiers.css';
  import Aujourdhui from './pages/Aujourdhui.svelte';
  import Tous from './pages/Tous.svelte';
  import Fiche from './pages/Fiche.svelte';
  import Formulaire from './pages/Formulaire.svelte';
  import Chemin from './pages/Chemin.svelte';
  import Parcours from './pages/Parcours.svelte';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const segs = $derived((params.reste ?? '').split('/').filter(Boolean));
  const page = $derived(segs[0] ?? '');
  const id = $derived(segs[1] ?? '');
</script>

{#key segs.join('/')}
  {#if page === 'tous'}<Tous />
  {:else if page === 'papier' && id}<Fiche {id} />
  {:else if page === 'ajouter'}<Formulaire />
  {:else if page === 'modifier' && id}<Formulaire {id} />
  {:else if page === 'chemin' && id}<Chemin {id} />
  {:else if page === 'parcours'}<Parcours />
  {:else}<Aujourdhui />{/if}
{/key}
