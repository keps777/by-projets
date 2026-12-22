<script lang="ts">
  // Application « Compte-rendu » (spec §24) : le rapport à ses responsables, sur le moteur des Rapports.
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import Jour from './Jour.svelte';
  import Rattraper from './Rattraper.svelte';
  import Bilan from './Bilan.svelte';
  import Historique from './Historique.svelte';
  import { etat } from './etat.svelte.ts';

  let { params = {} }: { params?: Record<string, string> } = $props();

  etat.relire();
  const page = $derived((params.reste ?? '').split('/'));
  const auj = $derived(aujourdhui());
  /** Jour affiché : celui de l'adresse s'il est passé, sinon aujourd'hui. */
  const jour = $derived(page[0] === 'jour' && /^\d{4}-\d{2}-\d{2}$/.test(page[1] ?? '') && page[1] < auj ? page[1] : auj);
</script>

{#if page[0] === 'rattraper'}
  <Rattraper />
{:else if page[0] === 'bilan'}
  <Bilan />
{:else if page[0] === 'historique'}
  <Historique />
{:else}
  {#key jour}<Jour {jour} />{/key}
{/if}
