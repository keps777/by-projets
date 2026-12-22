<script lang="ts">
  // Le sentier d'un projet : une étape par jour de jeûne ; le rouge marque aujourd'hui.
  import { jourCourt } from '../dates.ts';
  import { sentier, surCercle } from '../geometrie.ts';
  import { etat, trier } from '../logique.ts';
  import type { Jeune } from '../modele.ts';

  let { jeunes, aujourdhui, choisi = null, choisir }: { jeunes: Jeune[]; aujourdhui: string; choisi?: string | null; choisir: (id: string) => void } = $props();

  const dates = $derived(trier(jeunes));
  const s = $derived(sentier(dates.length));
  const rayons = [-75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75];
</script>

<svg viewBox="0 0 392 {s.hauteur}" role="group" aria-label="Chemin de {dates.length} {dates.length > 1 ? 'jours' : 'jour'} de jeûne">
  {#each rayons as a (a)}
    {@const de = surCercle(a, 0, 44)}
    {@const vers = surCercle(a, 0, 62)}
    <path class="rayon" d="M{196 + de.x} {66 + de.y}L{196 + vers.x} {66 + vers.y}" />
  {/each}
  <path class="soleil" d="M162 66A34 34 0 0 1 230 66Z" />
  <path class="colline" d="M0 120C60 84 110 70 196 66C286 70 340 96 392 126" />
  <path class="route" d={s.trace} />
  <path class="pas" d={s.trace} />
  {#each dates as j, i (j.id)}
    {@const p = s.noeuds[i]}
    {@const e = etat(j, aujourdhui)}
    {@const droite = p.x <= 196}
    <g class="noeud" class:choisi={choisi === j.id} role="button" tabindex="0" aria-label="{j.etape}, {jourCourt(j.jour)}" aria-pressed={choisi === j.id}
      onclick={() => choisir(j.id)} onkeydown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); choisir(j.id); } }}>
      <rect x={droite ? p.x - 24 : p.x - 170} y={p.y - 24} width="194" height="50" fill="transparent" />
      {#if e === 'auj'}<circle class="anneau" cx={p.x} cy={p.y} r="28" /><circle class="ici" cx={p.x} cy={p.y} r="17" />
      {:else if e === 'vecu'}<circle class="vecu" cx={p.x} cy={p.y} r="17" /><path class="coche" d="M{p.x - 7} {p.y + 1}l5 5 9-10" />
      {:else}<circle class="avenir" cx={p.x} cy={p.y} r="15" />{/if}
      <text class="nom" class:pale={e === 'avenir' || e === 'passe'} x={droite ? p.x + 30 : p.x - 30} y={p.y - 3} text-anchor={droite ? 'start' : 'end'}>{j.etape.length > 16 ? j.etape.slice(0, 15) + '…' : j.etape}</text>
      <text class="quand" x={droite ? p.x + 30 : p.x - 30} y={p.y + 17} text-anchor={droite ? 'start' : 'end'}>{j.jour === aujourdhui ? 'Aujourd’hui' : jourCourt(j.jour)}</text>
    </g>
  {/each}
</svg>

<style>
  svg { display: block; width: 100%; height: auto; }
  path, circle { stroke-linecap: round; stroke-linejoin: round; }
  .rayon { stroke: var(--gris); stroke-width: 2; }
  .soleil { fill: var(--carte-papier); stroke: var(--encre); stroke-width: 2; }
  .colline { fill: none; stroke: var(--trait); stroke-width: 1.5; }
  .route { fill: none; stroke: var(--cadre); stroke-width: 30; }
  .pas { fill: none; stroke: var(--gris); stroke-width: 2; stroke-dasharray: 2 10; }
  .noeud { cursor: pointer; }
  .noeud:focus-visible { outline: 2px solid var(--encre); }
  .anneau { fill: none; stroke: var(--rouge); stroke-width: 1.5; }
  .ici { fill: var(--rouge); }
  .vecu { fill: var(--encre); }
  .coche { fill: none; stroke: var(--papier); stroke-width: 2.8; }
  .avenir { fill: var(--papier); stroke: var(--gris); stroke-width: 2.5; }
  text { paint-order: stroke; stroke: var(--papier); stroke-width: 7; stroke-linejoin: round; }
  .nom { font-family: var(--serif); font-size: 22px; font-weight: 500; fill: var(--encre); }
  .nom.pale { fill: var(--gris); }
  .choisi .nom { text-decoration: underline; text-underline-offset: 4px; }
  .quand { font-size: 13px; fill: var(--gris); }
</style>
