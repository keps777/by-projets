<script lang="ts">
  // Bible (spec §38) : aujourd'hui, lire, les 66 livres, le cahier.
  import { routeur } from '../../routeur.svelte.ts';
  import './ma-bible.css';
  import Aujourdhui from './pages/Aujourdhui.svelte';
  import Lire from './pages/Lire.svelte';
  import Livres from './pages/Livres.svelte';
  import Cahier from './pages/Cahier.svelte';

  let { params: _ = {} }: { params?: Record<string, string> } = $props();
  const vue = $derived(routeur.chemin.replace(/^\/ma-bible\/?/, '').split('/')[0]);
</script>

<div class="mabible">
{#if vue === 'lire'}<Lire />
{:else if vue === 'livres'}<Livres />
{:else if vue === 'cahier'}<Cahier />
{:else}<Aujourdhui />{/if}
</div>

<style>
  .mabible { display: contents; }
</style>
