<script lang="ts">
  // Des choix qui disent leurs points.
  import type { Cran } from '../logique.ts';
  let { titre, crans, valeur, onchoisir }: { titre: string; crans: Cran[]; valeur: string; onchoisir: (id: string) => void } = $props();
</script>

<p class="etiquette">{titre}</p>
<div class="crans" role="group" aria-label={titre}>
  {#each crans as c (c.id)}
    <button type="button" aria-pressed={valeur === c.id} onclick={() => onchoisir(c.id)}><span>{c.nom}</span><b>+{c.points}</b></button>
  {/each}
</div>

<style>
  .etiquette { margin: 0; font-size: 13px; font-weight: 600; color: var(--gris); }
  .crans { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
  button { min-height: 52px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; padding: 4px 2px; border-radius: 12px; border: 1px solid var(--trait); background: var(--carte-papier); color: var(--encre); font: 600 12px var(--sans); }
  button b { font-family: var(--serif); font-size: 17px; font-weight: 500; }
  button[aria-pressed='true'] { background: var(--encre); border-color: var(--encre); color: var(--papier); }
</style>
