<script lang="ts">
  // Le jardin de l'année : une tige par mois, haute selon les gestes ; une fleur par mois exaucé.
  import type { Mois_ } from '../logique.ts';

  let { mois, courant }: { mois: Mois_[]; courant: number } = $props();
  const max = $derived(Math.max(8, ...mois.map((m) => m.gestes)));
  const tiges = $derived(mois.map((m, i) => {
    const h = m.gestes || m.exauces ? 46 + (m.gestes / max) * 190 : 0;
    return { x: 22 + i * 31.600, h, haut: 270 - h, feuilles: Math.floor(h / 28), m };
  }));
</script>

<svg viewBox="0 0 392 312" role="img" aria-label="Le jardin de l’année">
  {#each tiges as t, i (i)}
    {#if t.h}
      <path class="tige" d="M{t.x} 270C{t.x - 5} {270 - t.h * 0.35} {t.x + 5} {270 - t.h * 0.7} {t.x} {t.haut}" />
      {#each Array.from({ length: t.feuilles }) as _, k (k)}
        <path class="feuille" class:pale={k % 2} d="M0 0q8-9 16-3q-6 9-16 3z" transform="translate({t.x} {256 - k * 27}) {k % 2 ? 'scale(-1 1)' : ''}" />
      {/each}
      {#if t.m.exauces}
        <g transform="translate({t.x} {t.haut})">{#each [0, 72, 144, 216, 288] as a (a)}<circle class="petale" cx="0" cy="-7" r="6" transform="rotate({a})" />{/each}<circle class="coeur" r="4" /></g>
      {/if}
    {:else}
      <circle class="graine" cx={t.x} cy="266" r="2.500" />
    {/if}
    <text class:fort={i === courant} x={t.x} y="292">{'JFMAMJJASOND'[i]}</text>
    {#if i === courant}<circle class="ici" cx={t.x} cy="305" r="5" />{/if}
  {/each}
  <path class="sol" d="M4 271q96-8 192 0t192-1" />
</svg>

<style>
  svg { display: block; width: 100%; height: auto; }
  .tige { fill: none; stroke: #6e6e72; stroke-width: 2.500; stroke-linecap: round; }
  .feuille, .petale { fill: var(--encre); }
  .feuille.pale { fill: var(--gris); }
  .coeur { fill: var(--papier); stroke: var(--gris); }
  .graine { fill: var(--gris); }
  .sol { fill: none; stroke: var(--encre); stroke-width: 2.500; stroke-linecap: round; }
  text { font-family: var(--sans); font-size: 12px; fill: var(--gris); text-anchor: middle; }
  text.fort { fill: var(--encre); font-weight: 700; }
  .ici { fill: var(--rouge); }
</style>
