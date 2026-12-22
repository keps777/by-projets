<script lang="ts">
  // RDQD : rencontre dynamique quotidienne avec Dieu (spec §21). Sous-pages : accueil, rencontre, page/<id>, cahier, coller, bible, projet/<id>.
  import { routeur } from '../../routeur.svelte.ts';
  import Accueil from './Accueil.svelte';
  import Rencontre from './Rencontre.svelte';
  import Page from './Page.svelte';
  import Cahier from './Cahier.svelte';
  import Coller from './Coller.svelte';
  import MaBible from './MaBible.svelte';
  import Projet from './Projet.svelte';

  let { params: _ = {} }: { params?: Record<string, string> } = $props();
  const reste = $derived(routeur.chemin.replace(/^\/rdqd\/?/, '').replace(/\/+$/, ''));
  const [vue, id] = $derived(reste.split('/'));
</script>

{#if vue === 'rencontre'}<Rencontre />
{:else if vue === 'page' && id}{#key id}<Page {id} />{/key}
{:else if vue === 'cahier'}<Cahier />
{:else if vue === 'coller'}<Coller />
{:else if vue === 'bible'}<MaBible />
{:else if vue === 'projet' && id}{#key id}<Projet {id} />{/key}
{:else}<Accueil />{/if}
