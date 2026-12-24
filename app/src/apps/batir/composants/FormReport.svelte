<script lang="ts">
  import { untrack } from 'svelte';
  import { ajouterJours } from '@core/dates.ts';
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import type { Promesse } from '../modele.ts';
  import { reporter } from '../magasin.ts';

  let { promesse, onfermer }: { promesse: Promesse | null; onfermer: () => void } = $props();
  let jour = $state('');
  $effect(() => { if (promesse) untrack(() => { jour = ''; }); });
  function a(j: string) {
    if (promesse && j) reporter(promesse.id, j);
    onfermer();
  }
</script>

<Volet ouvert={!!promesse} {onfermer} label="Reporter la promesse">
  <form class="form" onsubmit={(e) => { e.preventDefault(); a(jour); }}>
    <h2>Reporter</h2>
    <p>« {promesse?.texte} »</p>
    <div class="puces">
      <button type="button" class="puce" onclick={() => a(ajouterJours(aujourdhui(), 1))}>Demain</button>
      <button type="button" class="puce" onclick={() => a(ajouterJours(aujourdhui(), 7))}>Dans une semaine</button>
    </div>
    <label>Ou un autre jour<input class="champ" type="date" bind:value={jour} min={aujourdhui()} /></label>
    <button type="submit" class="valider" disabled={!jour || jour < aujourdhui()}>Reporter à ce jour</button>
  </form>
</Volet>
