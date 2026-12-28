<script lang="ts">
  // « Retraites » : préparer, vivre, clôturer et relire ses retraites avec Dieu (spec §39). Le sous-chemin choisit la page.
  import './retraites.css';
  import Accueil from './pages/Accueil.svelte';
  import Preparer from './pages/Preparer.svelte';
  import Fiche from './pages/Fiche.svelte';
  import Vivre from './pages/Vivre.svelte';
  import Conclure from './pages/Conclure.svelte';
  import Passees from './pages/Passees.svelte';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const segs = $derived((params.reste ?? '').split('/').filter(Boolean));
  const page = $derived(segs[0] ?? '');
  const id = $derived(segs[1] ?? '');
</script>

{#key segs.join('/')}
  {#if page === 'preparer'}<Preparer {id} />
  {:else if page === 'fiche' && id}<Fiche {id} />
  {:else if page === 'vivre' && id}<Vivre {id} />
  {:else if page === 'conclure' && id}<Conclure {id} />
  {:else if page === 'passees'}<Passees />
  {:else}<Accueil />{/if}
{/key}
