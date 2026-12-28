<script lang="ts">
  // Les chapitres d'un livre : lus, en cours, à lire ; le nombre de lectures quand il dépasse une.
  import { LIVRES } from '@core/bible.ts';

  let { l, fois, ici = 0, coches = null, onchoisir }: { l: number; fois: Map<string, number>; ici?: number; coches?: number[] | null; onchoisir: (c: number) => void } = $props();
</script>

<div class="tuiles">
  {#each { length: LIVRES[l].chapitres } as _, i (i)}
    {@const c = i + 1}
    {@const n = fois.get(`${l}.${c}`) ?? 0}
    <button type="button" class:lu={n > 0} class:ici={ici === c} class:coche={coches?.includes(c)} aria-pressed={coches ? coches.includes(c) : undefined}
      aria-label={`${LIVRES[l].nom} ${c}${n ? `, lu ${n} fois` : ', pas encore lu'}${ici === c ? ', tu es ici' : ''}`} onclick={() => onchoisir(c)}>
      {coches?.includes(c) ? '✓' : c}{#if n > 1}<small>{n}</small>{/if}
    </button>
  {/each}
</div>

<style>
  .tuiles { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 12px 8px; margin: 4px 0 14px; }
  button { position: relative; min-height: 46px; padding: 0; border-radius: 12px; border: 1px solid var(--r-bord); background: var(--r-touche); box-shadow: 0 4px 0 var(--r-tranche); color: var(--encre); font-size: 15px; font-weight: 600; }
  .lu { background: var(--encre); border-color: var(--encre); color: var(--papier); box-shadow: 0 4px 0 var(--r-tranche-inv); }
  .ici { background: var(--rouge-1); border-color: var(--rouge-1); color: var(--sur-rouge); box-shadow: 0 4px 0 var(--rouge-3); }
  .coche { outline: 3px solid var(--encre); outline-offset: 2px; }
  small { position: absolute; top: -7px; right: -4px; min-width: 18px; height: 18px; padding: 0 3px; box-sizing: border-box; border-radius: 9px; background: var(--papier); color: var(--encre); border: 1px solid var(--r-bord); font-size: 11px; line-height: 16px; }
</style>
