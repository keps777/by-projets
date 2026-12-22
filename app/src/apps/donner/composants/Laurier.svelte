<script lang="ts">
  // L'initiale entre deux branches.
  let { lettre }: { lettre: string } = $props();
  const feuilles = [[69, 170], [63, 138], [62, 106], [67, 74], [74, 46]]
    .map(([x, y]) => `M${x} ${y}q-6-13-21-11q6 13 21 11zM${x} ${y - 10}q11-3 12-14q-11 3-12 14z`).join('');
</script>

<svg viewBox="0 0 392 214" aria-hidden="true">
  <circle cx="196" cy="108" r="70" class="fin" />
  <circle cx="196" cy="108" r="86" class="points" />
  <circle cx="196" cy="108" r="104" class="leger" />
  <circle cx="196" cy="108" r="60" class="fond" />
  <text x="196" y="132">{lettre}</text>
  {#each ['', 'translate(392 0) scale(-1 1)'] as sens (sens)}
    <g transform={sens}><path d="M82 196Q48 120 78 30" class="branche" /><path d={feuilles} class="fin" /></g>
  {/each}
</svg>

<style>
  svg { display: block; width: 100%; max-height: 214px; }
  .fin { fill: none; stroke: var(--encre); stroke-width: 1.1; }
  .points { fill: none; stroke: var(--gris); stroke-width: 1.6; stroke-dasharray: 1 7; stroke-linecap: round; }
  .leger { fill: none; stroke: var(--trait); }
  .branche { fill: none; stroke: var(--gris); stroke-width: 1.2; }
  .fond { fill: var(--cadre); }
  text { font-family: var(--serif); font-size: 72px; font-weight: 500; fill: var(--encre); text-anchor: middle; }
</style>
