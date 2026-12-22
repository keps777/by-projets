<script lang="ts">
  import Icone from '../composants/Icone.svelte';
  import type { CaseSemaine } from '../logique.ts';
  let { cases }: { cases: CaseSemaine[] } = $props();
  const MOTS = { fait: 'fait', aujourdhui: 'aujourd’hui', prevu: 'prévu', vide: 'libre' };
</script>

<ol aria-label="Ma semaine">
  {#each cases as c (c.jour)}
    <li class={c.etat} aria-label="{c.jour} : {MOTS[c.etat]}">
      <span aria-hidden="true">{c.lettre}</span>
      <i><Icone nom={c.icone} taille={18} trait={c.etat === 'fait' ? 2.2 : 1.6} /></i>
    </li>
  {/each}
</ol>

<style>
  ol { list-style: none; display: grid; grid-template-columns: repeat(7, 1fr); margin: 14px 0 0; padding: 0; }
  li { display: flex; flex-direction: column; align-items: center; gap: 8px; font-size: 11px; font-weight: 600; color: var(--gris); }
  i { width: 36px; height: 36px; border-radius: 18px; display: flex; align-items: center; justify-content: center; background: var(--carte-papier); border: 1px solid var(--trait); box-sizing: border-box; }
  .fait i { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .aujourdhui { color: var(--encre); }
  .aujourdhui i { border: 2px solid var(--encre); color: var(--encre); }
  .prevu i { border-color: var(--gris); }
</style>
