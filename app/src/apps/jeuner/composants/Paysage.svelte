<script lang="ts">
  // Les collines et l'arc de la journée. `part` null : pas de jeûne en cours, l'arc reste en pointillés.
  import type { Snippet } from 'svelte';
  import { arc, surArc } from '../geometrie.ts';

  let { part = null, reperes = [], label, children }: {
    part?: number | null; reperes?: { t: number; fait: boolean }[]; label: string; children?: Snippet;
  } = $props();

  const CX = 220, CY = 238, R = 170;
  const soleil = $derived(part === null ? null : surArc(part, CX, CY, R));
</script>

<div class="paysage">
  <svg viewBox="0 0 440 390" role="img" aria-label={label}>
    <path class="c1" d="M-4 252C50 226 92 216 140 234C182 249 214 208 262 206C318 204 356 242 444 224V392H-4Z" />
    <path class="c2" d="M-4 306C64 276 132 270 196 294C252 315 318 278 368 276C396 275 420 284 444 292V392H-4Z" />
    <path class="c3" d="M-4 372C80 344 150 358 224 366C308 375 372 336 444 346V392H-4Z" />
    <path class="arbre" d="M92 268C103 286 101 306 92 308C83 306 81 286 92 268ZM92 288V318M112 286C120 299 118 314 112 315C106 314 104 299 112 286ZM112 301V324M300 263C309 278 308 295 300 297C292 295 291 278 300 263ZM300 280V306M322 247C335 268 332 291 322 293C312 291 309 268 322 247ZM322 270V304M342 275C350 288 348 302 342 303C336 302 334 288 342 275ZM342 289V312" />
    <path class="voie" d={arc(0, 1, CX, CY, R)} />
    {#if part !== null && part > 0}<path class="fait" d={arc(0, part, CX, CY, R)} />{/if}
    {#each reperes.filter((x) => part === null || Math.abs(x.t - part) > 0.08 || x.t === 0 || x.t === 1) as r (r.t)}
      {@const p = surArc(r.t, CX, CY, R)}
      <circle cx={p.x} cy={p.y} r="10" class:plein={r.fait} class="repere" />
      {#if r.fait}<path class="coche" d="M{p.x - 5} {p.y}l4 4 6-8" />{/if}
    {/each}
    {#if soleil}
      <circle cx={soleil.x} cy={soleil.y} r="20" class="halte" />
      <circle cx={soleil.x} cy={soleil.y} r="12" class="ici" />
    {/if}
  </svg>
  {@render children?.()}
</div>

<style>
  .paysage { position: relative; margin: 0 -24px; }
  svg { display: block; width: 100%; height: auto; }
  path, circle { stroke-linecap: round; stroke-linejoin: round; }
  .c1, .c2, .c3 { stroke: var(--trait); stroke-width: 1.5; }
  .c1 { fill: var(--carte-papier); }
  .c2 { fill: var(--cadre); }
  .c3 { fill: var(--papier); }
  .arbre { fill: var(--carte-papier); stroke: var(--gris); stroke-width: 1.3; }
  .voie { fill: none; stroke: var(--trait); stroke-width: 3; stroke-dasharray: 2 9; }
  .fait { fill: none; stroke: var(--encre); stroke-width: 7; }
  .repere { fill: var(--papier); stroke: var(--encre); stroke-width: 2; }
  .repere.plein { fill: var(--encre); }
  .coche { fill: none; stroke: var(--papier); stroke-width: 2.4; }
  .halte { fill: var(--papier); }
  .ici { fill: var(--rouge); }
</style>
