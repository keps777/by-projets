<script lang="ts">
  // Un livre en volume, dessiné au trait : tranche, dos nervuré, titre sur la couverture, signet si on y est.
  import { lignesDeTitre } from '../formes.ts';
  let { titre, auteur = '', grand = false, signet = false }: { titre: string; auteur?: string; grand?: boolean; signet?: boolean } = $props();
  const g = $derived(grand
    ? { W: 222, H: 286, dx: 40, dy: 20, police: 29, inter: 34, large: 12, max: 5, bande: 24 }
    : { W: 118, H: 168, dx: 22, dy: 20, police: 13.5, inter: 16, large: 11, max: 5, bande: 24 });
  const lignes = $derived(lignesDeTitre(titre, g.large, g.max));
  const cx = $derived(4 + g.bande + (g.W - g.bande) / 2);
  const bas = $derived(26 + g.H);
  const vue = $derived({ l: 4 + g.W + g.dx + 4, h: bas + (signet ? 48 : 4) });
  const max = $derived(grand ? 22 : 12);
  const court = $derived(auteur.length > max ? `${auteur.slice(0, max - 1)}…` : auteur);
</script>

<svg class={grand ? 'grand' : 'petit'} viewBox="0 0 {vue.l} {vue.h}" width={vue.l} height={vue.h} role="img" aria-label="{titre}{auteur ? `, ${auteur}` : ''}">
  {#if signet}<path class="rouge" d="M{g.W - 42} {bas - 6}h22v52l-11 -12l-11 12z" />{/if}
  <path class="tranche" d="M4 26l{g.dx} -{g.dy}h{g.W}l-{g.dx} {g.dy}z" />
  <path class="tranche" d="M{4 + g.W} 26l{g.dx} -{g.dy}v{g.H}l-{g.dx} {g.dy}z" />
  {#each [1, 2, 3, 4, 5, 6, 7, 8] as i (i)}
    <path class="page" d="M{4 + g.W + (g.dx * i) / 9} {26 - (g.dy * i) / 9 + 2}v{g.H - 6}M{4 + (g.dx * i) / 9 + 2} {26 - (g.dy * i) / 9}h{g.W - 8}" />
  {/each}
  <rect class="plat" x="4" y="26" width={g.W} height={g.H} />
  <rect class="dos" x="4" y="26" width={g.bande} height={g.H} />
  <path class="nerf" d="M4 44h24M4 52h24M4 {bas - 30}h24M4 {bas - 22}h24" />
  <rect class="filet" x={4 + g.bande + 12} y="40" width={g.W - g.bande - 26} height={g.H - 28} />
  {#if grand}<rect class="filet pale" x={4 + g.bande + 17} y="45" width={g.W - g.bande - 36} height={g.H - 38} />{/if}
  {#each lignes as l, i (i)}
    <text class="titre" x={cx} y={26 + g.H * (grand ? 0.33 : 0.3) - ((lignes.length - 1) * g.inter) / 2 + i * g.inter} font-size={g.police}>{l}</text>
  {/each}
  <path class="fleuron" d="M{cx} {26 + g.H * 0.64}l6 6l-6 6l-6 -6z" />
  <path class="trait" d="M{cx - 30} {26 + g.H * 0.64 + 6}h20M{cx + 10} {26 + g.H * 0.64 + 6}h20" />
  <text class="auteur" x={cx} y={bas - 22}>{court}</text>
</svg>

<style>
  svg { display: block; max-width: 100%; }
  svg.grand { width: auto; height: min(356px, 38dvh); margin: 0 auto; overflow: visible; }
  svg.petit { width: 146px; height: auto; flex: none; }
  .tranche { fill: var(--cadre); stroke: var(--milieu); }
  .page { stroke: var(--milieu); fill: none; }
  .plat { fill: var(--trait); stroke: var(--gris); stroke-width: 1.5; }
  .dos { fill: var(--cadre); stroke: var(--gris); stroke-width: 1.5; }
  .nerf { stroke: var(--gris); stroke-width: 2; }
  .filet { fill: none; stroke: var(--gris); }
  .filet.pale { stroke: var(--milieu); }
  .titre { fill: var(--encre); font-family: var(--serif); font-weight: 500; text-anchor: middle; }
  .fleuron { fill: var(--encre); }
  .trait { stroke: var(--gris); }
  .auteur { fill: var(--gris); font-size: 12px; font-weight: 600; letter-spacing: 1.5px; text-anchor: middle; text-transform: uppercase; }
  .petit .auteur { font-size: 9px; letter-spacing: 0.5px; }
  .rouge { fill: var(--rouge); }
</style>
