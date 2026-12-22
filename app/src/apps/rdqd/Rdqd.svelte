<script lang="ts">
  // RDQD : rencontre dynamique quotidienne avec Dieu (spec §21).
  // Sous-pages : accueil, rencontre, page/<id>, cahier, coller, bible, livre/<n>, projets, projet/<id>.
  import { routeur } from '../../routeur.svelte.ts';
  import './rdqd.css';
  import Accueil from './Accueil.svelte';
  import Rencontre from './Rencontre.svelte';
  import Page from './Page.svelte';
  import Cahier from './Cahier.svelte';
  import Coller from './Coller.svelte';
  import MaBible from './MaBible.svelte';
  import Livre from './Livre.svelte';
  import Projets from './Projets.svelte';
  import Projet from './Projet.svelte';

  let { params: _ = {} }: { params?: Record<string, string> } = $props();
  const reste = $derived(routeur.chemin.replace(/^\/rdqd\/?/, '').replace(/\/+$/, ''));
  const [vue, id] = $derived(reste.split('/'));
</script>

<div class="rdqd">
{#if vue === 'rencontre'}<Rencontre />
{:else if vue === 'page' && id}{#key id}<Page {id} />{/key}
{:else if vue === 'cahier'}<Cahier />
{:else if vue === 'coller'}<Coller />
{:else if vue === 'bible'}<MaBible />
{:else if vue === 'livre' && id}{#key id}<Livre l={Number(id)} />{/key}
{:else if vue === 'projets'}<Projets />
{:else if vue === 'projet' && id}{#key id}<Projet {id} />{/key}
{:else}<Accueil />{/if}
</div>

<style>
  .rdqd { display: contents; }
</style>
