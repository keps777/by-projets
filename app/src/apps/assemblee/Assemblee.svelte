<script lang="ts">
  // « Assemblée de maison » : préparer la prochaine rencontre, la vivre, prendre soin des personnes, multiplier (spec §43).
  import './assemblee.css';
  import Prochaine from './pages/Prochaine.svelte';
  import Vivre from './pages/Vivre.svelte';
  import Personnes from './pages/Personnes.svelte';
  import Parcours from './pages/Parcours.svelte';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const segs = $derived((params.reste ?? '').split('/').filter(Boolean));
  const page = $derived(segs[0] ?? '');
  const id = $derived(segs[1] ?? '');
</script>

{#key segs.join('/')}
  {#if page === 'vivre' && id}<Vivre {id} />
  {:else if page === 'personnes'}<Personnes />
  {:else if page === 'parcours'}<Parcours />
  {:else}<Prochaine />{/if}
{/key}
