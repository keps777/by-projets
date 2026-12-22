<script lang="ts">
  // Choisir un passage : livre, chapitre, version (spec §21).
  import { LIVRES } from '@core/bible.ts';
  import { VERSIONS } from '../../data/actions/bible.ts';
  import Volet from '../../ui/Volet.svelte';
  import type { Lieu } from './modele.ts';

  let { ouvert, depart, version, onchoisir, onversion, onfermer }: {
    ouvert: boolean; depart: Lieu; version: string;
    onchoisir: (l: Lieu) => void; onversion?: (v: string) => void; onfermer: () => void;
  } = $props();

  let livre = $state(0);
  $effect(() => { if (ouvert) livre = depart.l; });
</script>

<Volet {ouvert} {onfermer} label="Choisir le passage">
  <h2>Ouvrir un passage</h2>
  <label class="rubrique" for="rdqd-livre">Livre</label>
  <select id="rdqd-livre" class="champ" value={String(livre)} onchange={(e) => (livre = Number(e.currentTarget.value))}>
    <optgroup label="Ancien Testament">{#each LIVRES.slice(0, 39) as x, i (x.nom)}<option value={String(i)}>{x.nom}</option>{/each}</optgroup>
    <optgroup label="Nouveau Testament">{#each LIVRES.slice(39) as x, i (x.nom)}<option value={String(i + 39)}>{x.nom}</option>{/each}</optgroup>
  </select>
  <p class="rubrique">Chapitre</p>
  <div class="grille">
    {#each { length: LIVRES[livre]?.chapitres ?? 0 } as _, i (i)}
      <button type="button" class:ici={livre === depart.l && i + 1 === depart.c} aria-label={`Chapitre ${i + 1}`} onclick={() => onchoisir({ l: livre, c: i + 1, v: 1 })}>{i + 1}</button>
    {/each}
  </div>
  {#if onversion}
    <p class="rubrique">Version</p>
    <div class="versions">
      {#each VERSIONS as v (v.id)}<button type="button" class="puce" aria-pressed={version === v.id} onclick={() => onversion(v.id)}>{v.nom}</button>{/each}
    </div>
  {/if}
</Volet>

<style>
  h2 { font-size: 28px; }
  .grille { display: grid; grid-template-columns: repeat(auto-fill, minmax(48px, 1fr)); gap: 6px; max-height: 300px; overflow-y: auto; flex: none; }
  .grille button { min-height: 44px; border: 1px solid var(--trait); border-radius: 10px; background: none; font-size: 16px; color: var(--encre); }
  .grille button.ici { border: 2px solid var(--rouge); font-weight: 700; }
  .versions { display: flex; flex-wrap: wrap; gap: 8px; }
  .versions .puce { min-height: 44px; }
</style>
