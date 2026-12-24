<script lang="ts">
  // Persévérer (spec §35) : la communion fraternelle. Sous-pages : rencontres, entraide, cahier, cahier/note/<id>, cahier/nouvelle.
  import './perseverer.css';
  import { magasin } from '../../data/magasin.svelte.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { lireTout } from './depot.ts';
  import Aujourdhui from './ecrans/Aujourdhui.svelte';
  import Rencontres from './ecrans/Rencontres.svelte';
  import Entraide from './ecrans/Entraide.svelte';
  import Cahier from './ecrans/Cahier.svelte';
  import Note from './ecrans/Note.svelte';

  let { params = {} }: { params?: Record<string, string> } = $props();

  const page = $derived((params.reste ?? '').split('/'));
  const donnees = $derived(lireTout());
  const auj = $derived(aujourdhui());
  const commun = $derived({ donnees, auj });
</script>

<div class="perseverer">
{#if page[0] === 'rencontres'}
  <Rencontres {...commun} />
{:else if page[0] === 'entraide'}
  <Entraide {...commun} />
{:else if page[0] === 'cahier' && (page[1] === 'note' || page[1] === 'nouvelle')}
  <!-- Le formulaire se remplit à sa création : on attend que les fiches soient là. -->
  {#if magasin.pret}{#key `${page[1]}/${page[2] ?? ''}`}<Note {...commun} id={page[1] === 'note' ? (page[2] ?? '') : null} />{/key}{/if}
{:else if page[0] === 'cahier'}
  <Cahier {...commun} />
{:else}
  <Aujourdhui {...commun} />
{/if}
</div>
