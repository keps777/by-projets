<script lang="ts">
  // « Donner à Dieu » (spec §41) : la dîme, les offrandes, les engagements. Le sous-chemin choisit l'écran.
  import { untrack } from 'svelte';
  import './donner-a-dieu.css';
  import { accorder } from './rapport.ts';
  import { vue } from './etat.svelte.ts';
  import Accueil from './ecrans/Accueil.svelte';
  import Noter from './ecrans/Noter.svelte';
  import Don from './ecrans/Don.svelte';
  import Engagements from './ecrans/Engagements.svelte';
  import Engagement from './ecrans/Engagement.svelte';
  import FormEngagement from './ecrans/FormEngagement.svelte';
  import Annee from './ecrans/Annee.svelte';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const segs = $derived((params.reste ?? '').split('/').filter(Boolean));
  const page = $derived(segs[0] ?? '');
  const id = $derived(segs[1] ?? '');

  // Le rapport suit les dons, même ceux notés ailleurs ou avant.
  $effect(() => {
    const dons = vue.dons;
    untrack(() => accorder(dons));
  });
</script>

<div class="donner-a-dieu">
  {#key segs.join('/')}
    {#if page === 'noter'}<Noter engagement={id} />
    {:else if page === 'don' && id}<Don {id} />
    {:else if page === 'engagements'}<Engagements />
    {:else if page === 'engagement' && id === 'nouveau'}<FormEngagement />
    {:else if page === 'engagement' && id && segs[2] === 'modifier'}<FormEngagement {id} />
    {:else if page === 'engagement' && id}<Engagement {id} />
    {:else if page === 'annee'}<Annee />
    {:else}<Accueil />{/if}
  {/key}
</div>
