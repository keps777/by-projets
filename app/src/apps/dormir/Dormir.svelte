<script lang="ts">
  // « Dormir » : se coucher à l'heure et dormir assez (spec §50). Le sous-chemin choisit la page.
  import CeSoir from './pages/CeSoir.svelte';
  import Nuits from './pages/Nuits.svelte';
  import Nuit from './pages/Nuit.svelte';
  import Reglages from './pages/Reglages.svelte';
  import { routeur } from '../../routeur.svelte.ts';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const page = $derived((params.reste ?? '').split('/').filter(Boolean)[0] ?? '');
</script>

{#key page + routeur.recherche}
  {#if page === 'nuits'}<Nuits />
  {:else if page === 'nuit'}<Nuit />
  {:else if page === 'reglages'}<Reglages />
  {:else}<CeSoir />{/if}
{/key}
