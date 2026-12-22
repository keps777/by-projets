<script lang="ts">
  // Actions évangéliques (spec §33). Sous-pages : accueil, calendrier, projets, campagne/<id>, cahier, parcours,
  // action/<id>[/preparer|equipe|direct|rapport].
  import { routeur } from '../../routeur.svelte.ts';
  import Accueil from './ecrans/Accueil.svelte';
  import Calendrier from './ecrans/Calendrier.svelte';
  import Chemin from './ecrans/Chemin.svelte';
  import Preparer from './ecrans/Preparer.svelte';
  import Equipe from './ecrans/Equipe.svelte';
  import Direct from './ecrans/Direct.svelte';
  import Rapport from './ecrans/Rapport.svelte';
  import Projets from './ecrans/Projets.svelte';
  import Campagne from './ecrans/Campagne.svelte';
  import Cahier from './ecrans/Cahier.svelte';
  import Parcours from './ecrans/Parcours.svelte';
  import Introuvable from './ecrans/Introuvable.svelte';
  import { action } from './depot.ts';
  import './actions.css';

  let { params: _ = {} }: { params?: Record<string, string> } = $props();
  const reste = $derived(routeur.chemin.replace(/^\/actions\/?/, '').replace(/\/+$/, ''));
  const [vue, id, sous] = $derived(reste.split('/'));
</script>

<div class="actions signet">
  {#if vue === 'action' && id}
    {#key id}
      {#if sous === 'preparer'}<Preparer {id} />
      {:else if sous === 'equipe'}<Equipe {id} />
      {:else if sous === 'direct'}<Direct {id} />
      {:else if sous === 'rapport'}
        <!-- Le formulaire se remplit à sa création : on attend que la fiche soit là. -->
        {#if action(id)}<Rapport {id} />{:else}<Introuvable />{/if}
      {:else}<Chemin {id} />{/if}
    {/key}
  {:else if vue === 'calendrier'}<Calendrier />
  {:else if vue === 'projets'}<Projets />
  {:else if vue === 'campagne' && id}{#key id}<Campagne {id} />{/key}
  {:else if vue === 'cahier'}<Cahier />
  {:else if vue === 'parcours'}<Parcours />
  {:else}<Accueil />{/if}
</div>
