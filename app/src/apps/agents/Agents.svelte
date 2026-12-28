<script lang="ts">
  // « Agents IA » : un agent par thème, chacun sa zone (veilles, épisodes vidéo, réglages) ; Appius reprend sur mes applications (spec §44).
  import './agents.css';
  import Accueil from './pages/Accueil.svelte';
  import Zone from './pages/Zone.svelte';
  import Episodes from './pages/Episodes.svelte';
  import { agentDeBase } from './modele.ts';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const segs = $derived((params.reste ?? '').split('/').filter(Boolean));
  const page = $derived(segs[0] ?? '');
  const id = $derived(segs[1] ?? '');
</script>

{#key segs.join('/')}
  {#if page === 'a' && agentDeBase(id)}<Zone {id} />
  {:else if page === 'episodes'}<Episodes />
  {:else}<Accueil />{/if}
{/key}
