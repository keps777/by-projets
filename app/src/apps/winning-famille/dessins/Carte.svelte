<script lang="ts">
  // La carte : de la maison vers chaque proche, un point par pas.
  import Icone from '../composants/Icone.svelte';
  import { initiale } from '../logique.ts';
  import type { Chemin, Proche } from '../modele.ts';

  let { routes }: { routes: { p: Proche; c: Chemin }[] } = $props();
  const PLACES = [[72, 60], [322, 58], [322, 312], [70, 308], [196, 46]];
  const C = [196, 204];
  const courbe = (x: number, y: number) => `M${C[0]} ${C[1]}C${C[0]} ${(C[1] + y) / 2} ${x} ${(C[1] + y) / 2} ${x} ${y}`;
  const point = (x: number, y: number, t: number) => {
    const m = (C[1] + y) / 2, u = 1 - t;
    return [u * u * u * C[0] + 3 * u * u * t * C[0] + 3 * u * t * t * x + t * t * t * x, u * u * u * C[1] + 3 * u * u * t * m + 3 * u * t * t * m + t * t * t * y];
  };
  const anneau = (x: number, y: number, r: number) => `M${x - r} ${y}c0-${r * 0.9} ${r * 0.8}-${r * 1.1} ${r * 1.3}-${r * 0.7}s${r} ${r * 0.9} ${r * 0.5} ${r * 1.4}-${r * 1.8} ${r * 0.6}-${r * 1.8}-${r * 0.7}z`;
  const SAPINS = [[40, 250], [56, 232], [72, 256], [330, 196], [346, 180]];
</script>

<div class="carte-chemins">
  <svg viewBox="0 0 392 372" aria-hidden="true">
    {#each [20, 36, 52, 68, 84] as r (r)}<path class="relief" d={anneau(58, 70, r)} /><path class="relief" d={anneau(334, 112, r)} /><path class="relief" d={anneau(96, 344, r)} />{/each}
    <path class="riviere" d="M0 132C60 110 110 130 170 190S290 250 392 282" /><path class="gue" d="M0 132C60 110 110 130 170 190S290 250 392 282" />
    {#each SAPINS as [x, y] (x)}<path class="sapin" d="M{x} {y - 26}l-8 12h4l-7 11h22l-7-11h4zM{x} {y - 3}v6" />{/each}
    {#each routes.slice(0, PLACES.length) as { p, c }, i (p.id)}
      {@const [x, y] = PLACES[i]}
      {@const fait = c.pas.filter((s) => s.fait).length}
      <path class="voie" class:ouverte={fait > 0} d={courbe(x, y)} />
      {#each c.pas as s, k (s.id)}
        {@const [px, py] = point(x, y, 0.16 + (0.66 * k) / Math.max(1, c.pas.length - 1))}
        <circle class="pas" class:fait={s.fait} cx={px} cy={py} r="4.500" />
      {/each}
      <circle class="noeud" cx={x} cy={y} r="27" /><text class="initiale" x={x} y={y + 8}>{initiale(p.nom)}</text>
      <text class="nom" x={x} y={y + 45}>{p.nom.length > 13 ? p.nom.slice(0, 12) + '…' : p.nom}</text>
    {/each}
    <circle class="foyer" cx={C[0]} cy={C[1]} r="29" />
    <circle class="ici" cx={C[0] + 21} cy={C[1] - 21} r="8" />
  </svg>
  <span class="logo"><Icone nom="maison" taille={28} /></span>
  {#each routes.slice(0, PLACES.length) as { p }, i (p.id)}
    <a href="/winning-famille/chemin/{p.id}" aria-label="Chemin de {p.nom} sur la carte" style:left="{(PLACES[i][0] / 392) * 100}%" style:top="{(PLACES[i][1] / 372) * 100}%"></a>
  {/each}
</div>

<style>
  .carte-chemins { position: relative; border: 1px solid var(--trait); border-radius: 18px; background: var(--carte-papier); overflow: hidden; }
  svg { display: block; width: 100%; height: auto; }
  .relief { fill: none; stroke: var(--trait); stroke-width: 1; }
  .riviere { fill: none; stroke: var(--cadre); stroke-width: 20; }
  .gue { fill: none; stroke: var(--gris); stroke-width: 1; stroke-dasharray: 8 9; }
  .sapin { fill: var(--cadre); stroke: var(--gris); stroke-width: 1; }
  .voie { fill: none; stroke: var(--encre); stroke-width: 3; stroke-linecap: round; stroke-dasharray: 2 8; }
  .voie.ouverte { stroke-dasharray: none; }
  .pas { fill: var(--papier); stroke: var(--encre); stroke-width: 2; }
  .pas.fait { fill: var(--encre); }
  .noeud { fill: var(--papier); stroke: var(--encre); stroke-width: 1.500; }
  .initiale { font-family: var(--serif); font-size: 21px; fill: var(--encre); text-anchor: middle; }
  .nom { font-family: var(--sans); font-size: 12px; fill: var(--encre); text-anchor: middle; paint-order: stroke; stroke: var(--carte-papier); stroke-width: 5px; stroke-linejoin: round; }
  .foyer { fill: var(--encre); }
  .ici { fill: var(--rouge); stroke: var(--carte-papier); stroke-width: 2.500; }
  .logo { position: absolute; left: 50%; top: calc(204 / 372 * 100%); transform: translate(-50%, -50%); color: var(--papier); }
  a { position: absolute; width: 58px; height: 58px; margin: -29px 0 0 -29px; border-radius: 29px; }
</style>
