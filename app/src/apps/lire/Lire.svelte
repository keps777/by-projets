<script lang="ts">
  // « Dévorer » : la littérature chrétienne (spec §23). Le sous-chemin choisit la page.
  import './lire.css';
  import Aujourdhui from './pages/Aujourdhui.svelte';
  import Seance from './pages/Seance.svelte';
  import Livres from './pages/Livres.svelte';
  import Ajouter from './pages/Ajouter.svelte';
  import Fiche from './pages/Fiche.svelte';
  import Synthese from './pages/Synthese.svelte';
  import Enseigner from './pages/Enseigner.svelte';
  import Projets from './pages/Projets.svelte';
  import NouveauProjet from './pages/NouveauProjet.svelte';
  import Projet from './pages/Projet.svelte';
  import Carnet from './pages/Carnet.svelte';
  import Relire from './pages/Relire.svelte';
  import Moi from './pages/Moi.svelte';
  import Regle from './pages/Regle.svelte';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const segs = $derived((params.reste ?? '').split('/').filter(Boolean));
  const page = $derived(segs[0] ?? '');
  const id = $derived(segs[1] ?? '');
</script>

{#key segs.join('/')}
  {#if page === 'seance'}<Seance />
  {:else if page === 'livres'}<Livres />
  {:else if page === 'ajouter'}<Ajouter />
  {:else if page === 'livre' && id}<Fiche {id} />
  {:else if page === 'synthese' && id}<Synthese {id} />
  {:else if page === 'enseigner' && id}<Enseigner {id} />
  {:else if page === 'projets'}<Projets />
  {:else if page === 'projet' && id === 'nouveau'}<NouveauProjet />
  {:else if page === 'projet' && id}<Projet {id} />
  {:else if page === 'carnet'}<Carnet />
  {:else if page === 'relire'}<Relire />
  {:else if page === 'moi'}<Moi />
  {:else if page === 'regle'}<Regle />
  {:else}<Aujourdhui />{/if}
{/key}
