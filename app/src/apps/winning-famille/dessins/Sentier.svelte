<script lang="ts">
  // Le sentier des pas, du bas vers la lumière ; le pas courant en rouge.
  import Icone from '../composants/Icone.svelte';
  import type { Pas } from '../modele.ts';

  let { pas, ontouche }: { pas: Pas[]; ontouche: (p: Pas) => void } = $props();
  const H = $derived(Math.max(440, pas.length * 82 + 90));
  const points = $derived(pas.map((_, i) => [i % 2 ? 254 : 110, H - 46 - (i * (H - 150)) / Math.max(1, pas.length - 1)]));
  const courant = $derived(pas.findIndex((p) => !p.fait));
  const lien = (a: number[], b: number[]) => `M${a[0]} ${a[1]}C${a[0]} ${(a[1] + b[1]) / 2} ${b[0]} ${(a[1] + b[1]) / 2} ${b[0]} ${b[1]}`;
</script>

<div class="sentier">
  <svg viewBox="0 0 392 {H}" aria-hidden="true">
    <circle class="soleil" cx="106" cy="100" r="42" />
    <path class="rayons" d="M106 46V30M68 62L56 50M144 62l12-12M52 100H36M160 100h16" />
    {#each [0.22, 0.45, 0.68] as h, i (h)}
      <path class="colline c{i}" d="M0 {H * h}C90 {H * h - 34} 170 {H * h + 22} 250 {H * h - 6}S350 {H * h - 26} 392 {H * h - 8}V{H}H0Z" />
    {/each}
    {#each [[30, 0.6], [356, 0.5], [340, 0.82], [44, 0.86]] as [x, y] (x)}<path class="sapin" d="M{x} {H * y - 28}l-9 13h5l-8 12h24l-8-12h5z" />{/each}
    {#each points.slice(1) as b, i (i)}
      <path class="lit" d={lien(points[i], b)} />
      <path class="trace" class:avenir={courant >= 0 && i >= courant} d={lien(points[i], b)} />
    {/each}
  </svg>
  {#each pas as p, i (p.id)}
    <button type="button" class="etape" class:gauche={i % 2 === 1} class:ici={i === courant} style:top="{(points[i][1] / H) * 100}%" style:left="{(points[i][0] / 392) * 100}%" onclick={() => ontouche(p)}>
      <i class:fait={p.fait}>{#if p.fait}<Icone nom="coche" taille={16} trait={2.6} />{/if}</i>
      <span><b>{p.titre}</b><small>{p.fait ? 'Fait' : p.detail || 'À venir'}</small></span>
    </button>
  {/each}
</div>

<style>
  .sentier { position: relative; border-radius: 18px; border: 1px solid var(--trait); background: var(--papier); overflow: hidden; }
  svg { display: block; width: 100%; height: auto; }
  .soleil { fill: var(--encre); }
  .rayons { stroke: var(--gris); stroke-width: 3; stroke-linecap: round; fill: none; }
  .colline { stroke: var(--trait); stroke-width: 1; }
  .c0 { fill: var(--carte-papier); }
  .c1 { fill: color-mix(in srgb, var(--cadre) 55%, var(--carte-papier)); }
  .c2 { fill: var(--cadre); }
  .sapin { fill: var(--trait); stroke: var(--gris); stroke-width: 1; }
  .lit { fill: none; stroke: var(--papier); stroke-width: 16; stroke-linecap: round; }
  .trace { fill: none; stroke: var(--encre); stroke-width: 4; stroke-linecap: round; }
  .trace.avenir { stroke-dasharray: 1 10; }
  .etape { position: absolute; display: flex; align-items: center; gap: 10px; transform: translate(-16px, -50%); background: none; border: 0; padding: 0; text-align: left; width: max-content; max-width: 62%; }
  .etape.gauche { flex-direction: row-reverse; transform: translate(calc(-100% + 16px), -50%); }
  i { width: 30px; height: 30px; flex: none; border-radius: 15px; box-sizing: border-box; border: 2px solid var(--encre); background: var(--papier); display: flex; align-items: center; justify-content: center; }
  i.fait { background: var(--encre); color: var(--papier); }
  .ici i { background: var(--rouge); border-color: var(--papier); box-shadow: 0 0 0 2px var(--rouge); }
  span { display: flex; flex-direction: column; min-width: 0; padding: 7px 12px; border-radius: 10px; background: var(--papier); border: 1px solid var(--trait); }
  .ici span { border-color: var(--encre); }
  b { font-size: 13px; }
  small { font-size: 12px; color: var(--gris); }
</style>
