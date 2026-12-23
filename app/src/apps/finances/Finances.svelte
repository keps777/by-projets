<script lang="ts">
  // « Finances » (spec §25) : savoir, décider, tenir. Le sous-chemin choisit la page.
  import './finances.css';
  import Aujourdhui from './pages/Aujourdhui.svelte';
  import Noter from './pages/Noter.svelte';
  import PuisJe from './pages/PuisJe.svelte';
  import Paie from './pages/Paie.svelte';
  import Point from './pages/Point.svelte';
  import Reglages from './pages/Reglages.svelte';
  import Projets from './pages/Projets.svelte';
  import Objectif from './pages/Objectif.svelte';
  import ObjectifForm from './pages/ObjectifForm.svelte';
  import Donner from './pages/Donner.svelte';
  import Cahier from './pages/Cahier.svelte';
  import Calendrier from './pages/Calendrier.svelte';
  import Factures from './pages/Factures.svelte';
  import Parcours from './pages/Parcours.svelte';
  import Etat from './pages/Etat.svelte';
  import Soldes from './pages/Soldes.svelte';
  import Revenus from './pages/Revenus.svelte';
  import Mois from './pages/Mois.svelte';
  import Annuler from './composants/Annuler.svelte';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const segs = $derived((params.reste ?? '').split('/').filter(Boolean));
  const page = $derived(segs[0] ?? '');
  const id = $derived(segs[1] ?? '');
</script>

<div class="finances" class:duo={page === '' || page === 'puis-je'} class:saisie={page === 'noter'}
  class:somme-titre={page === 'paie' || page === 'cahier' || page === 'etat' || (page === 'objectif' && id !== 'nouveau' && segs[2] !== 'modifier')}>
  {#key segs.join('/')}
    {#if page === 'noter'}<Noter {id} />
    {:else if page === 'puis-je'}<PuisJe />
    {:else if page === 'paie'}<Paie />
    {:else if page === 'point'}<Point />
    {:else if page === 'reglages'}<Reglages />
    {:else if page === 'projets'}<Projets />
    {:else if page === 'objectif' && id === 'nouveau'}<ObjectifForm genre={segs[2]} />
    {:else if page === 'objectif' && id && segs[2] === 'modifier'}<ObjectifForm {id} />
    {:else if page === 'objectif' && id}<Objectif {id} />
    {:else if page === 'donner'}<Donner />
    {:else if page === 'cahier'}<Cahier />
    {:else if page === 'calendrier'}<Calendrier />
    {:else if page === 'factures'}<Factures />
    {:else if page === 'parcours'}<Parcours />
    {:else if page === 'etat'}<Etat />
    {:else if page === 'soldes'}<Soldes />
    {:else if page === 'revenus'}<Revenus />
    {:else if page === 'mois'}<Mois />
    {:else}<Aujourdhui />{/if}
  {/key}
  <Annuler />
</div>
