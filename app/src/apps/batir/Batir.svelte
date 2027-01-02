<script lang="ts">
  // « Bâtir » (spec §36) : moi et une personne. /batir : choisir ; /batir/p/<id>[/onglet] : bâtir avec elle.
  import './batir.css';
  import Personnes from './ecrans/Personnes.svelte';
  import Aujourdhui from './ecrans/Aujourdhui.svelte';
  import Connaitre from './ecrans/Connaitre.svelte';
  import Promesses from './ecrans/Promesses.svelte';
  import Moments from './ecrans/Moments.svelte';
  import { choisir, genre, PREMIERE, titre as titreChoisi } from './magasin.ts';
  import { LIENS } from './ecrans/liens.ts';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const morceaux = $derived((params.reste ?? '').split('/'));
  // Les anciennes adresses (/batir/promesses) sont celles de la première personne.
  const id = $derived(morceaux[0] === 'p' ? (morceaux[1] ?? '') : morceaux[0] ? PREMIERE : '');
  const vue = $derived(morceaux[0] === 'p' ? (morceaux[2] ?? '') : morceaux[0]);
  const personne = $derived.by(() => { if (id) choisir(id); return id; });

  // Les écrans du lien choisi (vide : « Aujourd'hui ») ; le pont, les questions, les promesses et les moments restent à tous.
  const lie = $derived(personne ? genre() : undefined);
  // « Mes parents et Moi » n'a que ses propres écrans.
  const Ecran = $derived(lie && (lie === 'parents' || !['pont', 'connaitre', 'promesses', 'moments'].includes(vue)) ? (LIENS[lie][vue] ?? LIENS[lie]['']) : null);

  // L'iPhone prend le nom de l'icône dans la page : « X et Moi », sans le manifeste de Bâtir.
  $effect(() => {
    const titre = personne ? titreChoisi() : 'Bâtir';
    document.title = titre;
    document.querySelector('meta[name="apple-mobile-web-app-title"]')?.setAttribute('content', titre);
    if (personne) document.querySelector('link[rel="manifest"]')?.remove();
  });
</script>

<div class="batir">
  {#if !personne}<Personnes />
  {:else}
    {#key `${personne}/${lie ?? ''}`}
      {#if Ecran}{#key vue}<Ecran />{/key}
      {:else if vue === 'connaitre'}<Connaitre />
      {:else if vue === 'promesses'}<Promesses />
      {:else if vue === 'moments'}<Moments />
      {:else}<Aujourdhui />{/if}
    {/key}
  {/if}
</div>
