<script lang="ts">
  // « Bâtir » (spec §36) : moi et une personne. /batir : choisir ; /batir/p/<id>[/onglet] : bâtir avec elle.
  import './batir.css';
  import Personnes from './ecrans/Personnes.svelte';
  import Aujourdhui from './ecrans/Aujourdhui.svelte';
  import Connaitre from './ecrans/Connaitre.svelte';
  import Promesses from './ecrans/Promesses.svelte';
  import Moments from './ecrans/Moments.svelte';
  import { nomDe } from './logique.ts';
  import { choisir, PREMIERE, prenom } from './magasin.ts';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const morceaux = $derived((params.reste ?? '').split('/'));
  // Les anciennes adresses (/batir/promesses) sont celles de la première personne.
  const id = $derived(morceaux[0] === 'p' ? (morceaux[1] ?? '') : morceaux[0] ? PREMIERE : '');
  const vue = $derived(morceaux[0] === 'p' ? (morceaux[2] ?? '') : morceaux[0]);
  const personne = $derived.by(() => { if (id) choisir(id); return id; });

  // L'iPhone prend le nom de l'icône dans la page : « Moi & Prénom », sans le manifeste de Bâtir.
  $effect(() => {
    const titre = personne ? `Moi & ${nomDe(prenom())}` : 'Bâtir';
    document.title = titre;
    document.querySelector('meta[name="apple-mobile-web-app-title"]')?.setAttribute('content', titre);
    if (personne) document.querySelector('link[rel="manifest"]')?.remove();
  });
</script>

<div class="batir">
  {#if !personne}<Personnes />
  {:else}
    {#key personne}
      {#if vue === 'connaitre'}<Connaitre />
      {:else if vue === 'promesses'}<Promesses />
      {:else if vue === 'moments'}<Moments />
      {:else}<Aujourdhui />{/if}
    {/key}
  {/if}
</div>
