<script lang="ts">
  // La maison de famille : une fenêtre par proche, celle du jour allumée.
  import { initiale } from '../logique.ts';
  import type { Proche } from '../modele.ts';

  /** `gens[0]` est le proche du jour : il prend la fenêtre du haut, au milieu. */
  let { gens }: { gens: Proche[] } = $props();
  const PLACES = [[167, 164], [70, 164], [264, 164], [70, 264], [264, 264]];
  const ETOILES = [[93, 62], [359, 95], [102, 47], [250, 30], [340, 105], [118, 16], [34, 40], [372, 140], [285, 16], [24, 110], [330, 180], [60, 140]];
  const SAPINS = [[30, 1], [362, 0.85]];
</script>

<div class="maison">
  <svg viewBox="0 0 392 374" role="img" aria-label={gens[0] ? `La maison de famille, la fenêtre de ${gens[0].nom} est allumée` : 'La maison de famille, encore vide'}>
    {#each ETOILES as [x, y], i (i)}<circle cx={x} cy={y} r={0.8 + (i % 3) * 0.4} class="etoile" />{/each}
    <path class="lune" d="M346 22a22 22 0 1 0 20 33a18 18 0 0 1-20-33z" />
    <circle class="soleil" cx="346" cy="42" r="17" />
    <path class="trait" d="M284 62c-12-12 10-18-2-30s8-20 2-28" />
    <rect class="cadre" x="268" y="66" width="30" height="54" rx="2" />
    <rect class="plein" x="264" y="62" width="38" height="8" rx="4" />
    <rect class="mur" x="52" y="150" width="288" height="212" />
    <path class="mur" d="M24 156L196 44L368 156Z" />
    <path class="toit" d="M24 156L196 44L368 156" />
    <circle class="trait" cx="196" cy="111" r="17" /><path class="trait" d="M196 94v34M179 111h34" />
    <path class="porte" d="M167 362V283a29 29 0 0 1 58 0v79z" />
    <circle class="heurtoir" cx="196" cy="297" r="10" /><circle class="plein" cx="210" cy="322" r="2.5" />
    {#each PLACES as [x, y], i (i)}
      {@const p = gens[i]}
      <rect class={p ? (i === 0 ? 'plein' : 'vitre') : 'volet'} {x} {y} width="57" height="67" rx="6" />
      <path class="croisee" d="M{x + 28.5} {y}v67M{x} {y + 33}h57" />
      <rect class="appui" x={x - 7} y={y + 68} width="71" height="6" rx="3" />
      {#if p}
        <circle class="rond" class:allume={i === 0} cx={x + 28.5} cy={y + 36} r="16" />
        <text class="initiale" class:allume={i === 0} x={x + 28.5} y={y + 42}>{initiale(p.nom)}</text>
        <text class="nom" class:fort={i === 0} x={x + 28.5} y={y + 89}>{p.nom.length > 12 ? p.nom.slice(0, 11) + '…' : p.nom}</text>
        {#if i === 0}<circle class="ici" cx={x + 56} cy={y} r="8" />{/if}
      {/if}
    {/each}
    {#each SAPINS as [x, e] (x)}
      <g transform="translate({x} 362) scale({e})"><path class="sapin" d="M0-104L-22-62h11L-30-28h13L-38 4h76L17-28h13L11-62h11Z" /></g>
    {/each}
    <path class="sol" d="M-24 362q70-12 140-3t150-2q80-10 150 3v14H-24Z" />
  </svg>
  {#each gens.slice(0, PLACES.length) as p, i (p.id)}
    <a href="/winning-famille/proche/{p.id}" aria-label="Voir {p.nom}" style:left="{(PLACES[i][0] / 392) * 100}%" style:top="{(PLACES[i][1] / 374) * 100}%"></a>
  {/each}
</div>

<style>
  .maison { position: relative; margin: -12px 0 0; }
  svg { display: block; width: 100%; height: auto; overflow: visible; }
  a { position: absolute; width: 14.6%; height: 23%; border-radius: 6px; }
  .etoile { fill: var(--gris); opacity: 0.6; }
  .lune, .plein { fill: var(--encre); }
  .soleil { fill: none; stroke: var(--encre); stroke-width: 2; }
  .lune { display: none; }
  :global(:root[data-theme='nuit']) .lune { display: inline; }
  :global(:root[data-theme='nuit']) .soleil { display: none; }
  .trait, .croisee, .toit { fill: none; stroke: var(--gris); stroke-width: 1.2; stroke-linecap: round; stroke-linejoin: round; }
  .trait { opacity: 0.7; }
  .toit { stroke: var(--encre); stroke-width: 6; }
  .mur { fill: var(--carte-papier); stroke: var(--gris); stroke-width: 1.2; }
  .cadre, .porte, .sapin { fill: var(--cadre); stroke: var(--gris); stroke-width: 1; }
  .vitre { fill: var(--papier); stroke: var(--gris); stroke-width: 1; }
  .volet { fill: var(--cadre); stroke: var(--gris); stroke-width: 1; stroke-dasharray: 4 4; }
  .appui { fill: var(--gris); }
  .heurtoir { fill: none; stroke: var(--encre); stroke-width: 3; }
  .rond { fill: var(--cadre); }
  .rond.allume { fill: #111112; }
  :global(:root[data-theme='jour']) .rond.allume { fill: var(--papier); }
  .initiale { font-family: var(--serif); font-size: 18px; fill: var(--encre); text-anchor: middle; }
  .initiale.allume { fill: #f4f4f1; }
  :global(:root[data-theme='jour']) .initiale.allume { fill: var(--encre); }
  .nom { font-family: var(--sans); font-size: 12px; fill: var(--gris); text-anchor: middle; }
  .nom.fort { fill: var(--encre); font-weight: 700; }
  .ici { fill: var(--rouge); stroke: var(--papier); stroke-width: 2.5; }
  .sol { fill: var(--encre); }
  :global(:root[data-theme='jour']) .sol { fill: var(--trait); }
</style>
