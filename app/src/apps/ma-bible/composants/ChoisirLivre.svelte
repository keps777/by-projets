<script lang="ts">
  // Choisir : Ancien ou Nouveau Testament, le livre, puis le chapitre (ou le livre seul).
  import { LIVRES } from '@core/bible.ts';
  import Volet from '../../../ui/Volet.svelte';
  import Tuiles from './Tuiles.svelte';
  import { LIVRES_AT } from '../noyau/compteur.ts';

  let { ouvert, l, c = 0, fois, livreSeul = false, onchoisir, onfermer }: {
    ouvert: boolean; l: number; c?: number; fois: Map<string, number>; livreSeul?: boolean;
    onchoisir: (l: number, c: number) => void; onfermer: () => void;
  } = $props();

  let testament = $state<0 | 1>(0);
  let livre = $state<number | null>(null);
  $effect(() => { if (ouvert) { testament = l < LIVRES_AT ? 0 : 1; livre = null; } });
  const liste = $derived(LIVRES.map((x, i) => ({ x, i })).filter(({ i }) => (testament === 0 ? i < LIVRES_AT : i >= LIVRES_AT)));
  function prendre(i: number) {
    if (livreSeul) onchoisir(i, 1);
    else if (LIVRES[i].chapitres === 1) onchoisir(i, 1);
    else livre = i;
  }
</script>

<Volet {ouvert} {onfermer} label="Choisir un livre et un chapitre">
  {#if livre === null}
    <div class="onglets" role="tablist">
      <button type="button" role="tab" aria-selected={testament === 0} onclick={() => (testament = 0)}>Ancien Testament</button>
      <button type="button" role="tab" aria-selected={testament === 1} onclick={() => (testament = 1)}>Nouveau Testament</button>
    </div>
    <div class="livres">
      {#each liste as { x, i } (i)}
        {@const lus = Array.from({ length: x.chapitres }, (_, k) => fois.get(`${i}.${k + 1}`)).filter(Boolean).length}
        <button type="button" class:ici={i === l} onclick={() => prendre(i)}>
          <span>{x.nom}</span><i style:--p={`${(lus / x.chapitres) * 100}%`}></i>
        </button>
      {/each}
    </div>
  {:else}
    <div class="tete">
      <button type="button" class="rond" aria-label="Retour aux livres" onclick={() => (livre = null)}>‹</button>
      <h2>{LIVRES[livre].nom}</h2>
    </div>
    <Tuiles l={livre} {fois} ici={livre === l ? c : 0} onchoisir={(n) => onchoisir(livre!, n)} />
  {/if}
</Volet>

<style>
  .onglets { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .onglets button { min-height: 46px; border-radius: 14px; border: 1px solid var(--r-bord); background: var(--r-touche); color: var(--encre); font-size: 14px; font-weight: 600; }
  .onglets button[aria-selected='true'] { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .livres { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .livres button { position: relative; overflow: hidden; min-height: 50px; padding: 6px 12px 10px; text-align: left; border-radius: 12px; border: 1px solid var(--r-bord); background: var(--r-touche); color: var(--encre); font-size: 15px; font-weight: 600; }
  .livres button.ici { border: 2px solid var(--rouge); }
  .livres i { position: absolute; left: 0; bottom: 0; height: 4px; width: var(--p); background: var(--encre); }
  .tete { display: flex; align-items: center; gap: 12px; }
</style>
