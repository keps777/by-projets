<script lang="ts">
  // « Donner » (spec §27) : voir le besoin, préparer, semer en secret. Le sous-chemin choisit l'écran.
  import './donner.css';
  import Accueil from './ecrans/Accueil.svelte';
  import Noter from './ecrans/Noter.svelte';
  import Seme from './ecrans/Seme.svelte';
  import Personnes from './ecrans/Personnes.svelte';
  import Fiche from './ecrans/Fiche.svelte';
  import FichePersonne from './ecrans/FormPersonne.svelte';
  import Projets from './ecrans/Projets.svelte';
  import UnProjet from './ecrans/UnProjet.svelte';
  import FormProjet from './ecrans/FormProjet.svelte';
  import Cahier from './ecrans/Cahier.svelte';
  import Ecrire from './ecrans/Ecrire.svelte';
  import Jardin from './ecrans/Jardin.svelte';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const reste = $derived(params.reste ?? '');
  const segs = $derived(reste.split('/').filter(Boolean));
  const page = $derived(segs[0] ?? '');
  const id = $derived(segs[1] ?? '');
  const modifier = $derived(segs[2] === 'modifier');
</script>

{#key reste}
  {#if page === 'noter'}<Noter />
  {:else if page === 'geste' && id}<Noter {id} />
  {:else if page === 'seme' && id}<Seme {id} />
  {:else if page === 'personnes'}<Personnes />
  {:else if page === 'personne' && id === 'nouvelle'}<FichePersonne />
  {:else if page === 'personne' && id && modifier}<FichePersonne {id} />
  {:else if page === 'personne' && id}<Fiche {id} />
  {:else if page === 'projets'}<Projets />
  {:else if page === 'projet' && id === 'nouveau'}<FormProjet />
  {:else if page === 'projet' && id && modifier}<FormProjet {id} />
  {:else if page === 'projet' && id}<UnProjet {id} />
  {:else if page === 'cahier'}<Cahier />
  {:else if page === 'ecrire'}<Ecrire />
  {:else if page === 'parcours'}<Jardin />
  {:else}<Accueil />{/if}
{/key}
