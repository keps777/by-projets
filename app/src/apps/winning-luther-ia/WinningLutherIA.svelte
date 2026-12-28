<script lang="ts">
  // « Winning - Luther IA » (spec §42) : gagner des étudiants par Luther AI, par de vraies relations. Le sous-chemin choisit l'écran.
  import './wli.css';
  import Semaine from './ecrans/Semaine.svelte';
  import Personnes from './ecrans/Personnes.svelte';
  import Nouveau from './ecrans/Nouveau.svelte';
  import Personne from './ecrans/Personne.svelte';
  import RendezVous from './ecrans/RendezVous.svelte';
  import Fiche from './ecrans/Fiche.svelte';
  import Parcours from './ecrans/Parcours.svelte';
  import Objectifs from './ecrans/Objectifs.svelte';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const segs = $derived((params.reste ?? '').split('/').filter(Boolean));
  const page = $derived(segs[0] ?? '');
  const id = $derived(segs[1] ?? '');
</script>

{#key segs.join('/')}
  {#if page === 'personnes'}<Personnes />
  {:else if page === 'nouveau'}<Nouveau />
  {:else if page === 'personne' && id}<Personne {id} />
  {:else if page === 'rendez-vous'}<RendezVous />
  {:else if page === 'rv' && id}<Fiche {id} />
  {:else if page === 'parcours'}<Parcours />
  {:else if page === 'objectifs'}<Objectifs />
  {:else}<Semaine />{/if}
{/key}
