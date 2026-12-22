<script lang="ts">
  // Une étape dessinée : graine, germe, plante, arbre.
  import type { Etape } from '../logique.ts';
  let { etape }: { etape: Etape } = $props();
  // [hauteur des feuilles, envergure] pour chaque étape.
  const FEUILLES: Record<Etape, [number, number][]> = {
    seme: [], reflechit: [[202, 30]], revoir: [[210, 32], [192, 32], [168, 28], [150, 26]],
    cru: [[132, 20], [116, 20], [100, 20], [84, 20], [68, 20]]
  };
  const TIGE: Record<Etape, number> = { seme: 250, reflechit: 194, revoir: 140, cru: 70 };
  const feuille = (y: number, dx: number) => `M46 ${y}q${dx * 0.35} -22 ${dx} -18q${-dx * 0.2} 24 ${-dx} 18z`;
</script>

<svg viewBox="0 30 92 250" aria-hidden="true">
  <path class="sol" d="M0 250H92" />
  {#if etape === 'seme'}
    <ellipse cx="46" cy="264" rx="9" ry="6" transform="rotate(-24 46 264)" />
  {:else}
    <path class="tige" d="M46 250V{TIGE[etape]}" />
    {#each FEUILLES[etape] as [y, dx] (y)}<path d={feuille(y, dx)} /><path d={feuille(y, -dx)} />{/each}
    {#if etape === 'reflechit'}<path class="racine" d="M46 250q-4 14 -14 20M46 250q5 12 13 17" />{/if}
    {#if etape === 'cru'}<circle cx="46" cy="62" r="6" />{/if}
  {/if}
</svg>

<style>
  svg { display: block; width: 100%; height: auto; max-height: 230px; fill: currentColor; }
  .sol { stroke: var(--gris); stroke-width: 1.5; fill: none; }
  .tige { stroke: currentColor; stroke-width: 3; stroke-linecap: round; fill: none; }
  .racine { stroke: currentColor; stroke-width: 1.5; fill: none; }
</style>
