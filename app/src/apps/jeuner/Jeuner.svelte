<script lang="ts">
  // « Jeûner » : les jeûnes et ce qu'on y cherche (spec §26). Le sous-chemin choisit la page.
  import './jeuner.css';
  import { routeur } from '../../routeur.svelte.ts';
  import Annulation from './composants/Annulation.svelte';
  import Aujourdhui from './pages/Aujourdhui.svelte';
  import Moment from './pages/Moment.svelte';
  import Projets from './pages/Projets.svelte';
  import Projet from './pages/Projet.svelte';
  import Prevoir from './pages/Prevoir.svelte';
  import Modifier from './pages/Modifier.svelte';
  import Veille from './pages/Veille.svelte';
  import Lire from './pages/Lire.svelte';
  import Passage from './pages/Passage.svelte';
  import Cahier from './pages/Cahier.svelte';
  import Ecrire from './pages/Ecrire.svelte';
  import Parcours from './pages/Parcours.svelte';
  import Rompre from './pages/Rompre.svelte';
  import Relecture from './pages/Relecture.svelte';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const segs = $derived((params.reste ?? '').split('/').filter(Boolean));
  const page = $derived(segs[0] ?? '');
  const id = $derived(segs[1] ?? '');
  // « Prévoir » garde ses réponses d'une question à l'autre : sa recherche (?p=) ne recrée pas la page.
  const cle = $derived(segs.join('/') + (page === 'prevoir' ? '' : routeur.recherche));
</script>

{#key cle}
  {#if page === 'moment'}<Moment {id} />
  {:else if page === 'projets'}<Projets />
  {:else if page === 'projet' && id}<Projet {id} />
  {:else if page === 'prevoir'}<Prevoir />
  {:else if page === 'modifier' && id}<Modifier {id} />
  {:else if page === 'veille' && id}<Veille {id} />
  {:else if page === 'lire' && id}<Passage {id} />
  {:else if page === 'lire'}<Lire />
  {:else if page === 'cahier'}<Cahier />
  {:else if page === 'ecrire'}<Ecrire {id} />
  {:else if page === 'parcours'}<Parcours />
  {:else if page === 'rompre' && id}<Rompre {id} />
  {:else if page === 'relecture' && id}<Relecture {id} />
  {:else}<Aujourdhui />{/if}
{/key}
<Annulation page={cle} />
