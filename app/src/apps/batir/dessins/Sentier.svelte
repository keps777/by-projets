<script lang="ts">
  // Le chemin de pas japonais : ce qu'on a vécu, et la suite. Chaque pierre ouvre son moment.
  import type { Jour } from '@core/types.ts';
  import { couper, sousTitre, type EtatMoment, type Pas } from '../chemin.ts';
  import { CLAIR, ROUGE, VIDE } from './formes.ts';

  let { pas, auj, onouvrir }: { pas: Pas[]; auj: Jour; onouvrir: (id: string) => void } = $props();

  const XS = [66, 158, 72, 160, 80];
  const x = (i: number) => XS[i % XS.length], y = (i: number) => 48 + i * 96;
  const VOLUMES = { vecu: CLAIR, prochain: ROUGE, ensuite: VIDE };
  const MOTS: Record<EtatMoment, string> = { vecu: 'vécu', prochain: 'à préparer', ensuite: 'ensuite' };
  const n = $derived(pas.length || 3);
  const route = $derived(Array.from({ length: n }, (_, i) => `${i ? 'L' : 'M'}${x(i)} ${y(i) - 8}`).join(' '));
  const vecus = $derived(pas.filter((p) => p.etat === 'vecu').length);
  const label = $derived(pas.length ? `Votre chemin : ${vecus} moment${vecus > 1 ? 's' : ''} vécu${vecus > 1 ? 's' : ''}, ${pas.length - vecus} à venir` : 'Un chemin encore à tracer : trois pierres attendent');
  const touche = (e: KeyboardEvent, id: string) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onouvrir(id); } };
</script>

{#snippet pierre(i: number, etat: EtatMoment, numero: number)}
  {@const v = VOLUMES[etat]}
  <ellipse cx={x(i) + 6} cy={y(i) + 8} rx="42" ry="22" style="fill: var(--ombre)" />
  <g style="stroke: var(--arete)" stroke-dasharray={etat === 'ensuite' ? '4 4' : undefined}>
    <path d={`M${x(i) - 40} ${y(i) - 16}v16a40 21 0 0 0 80 0v-16Z`} style:fill={v.face} />
    <ellipse cx={x(i)} cy={y(i) - 16} rx="40" ry="21" style:fill={v.dessus} />
  </g>
  <text x={x(i)} y={y(i) - 9} class="numero" style:fill={v.encre}>{numero}</text>
{/snippet}

<svg class="scene" viewBox={`0 0 392 ${y(n - 1) + 36}`} role="group" aria-label={label}>
  <path d={route} style="fill: none; stroke: var(--doux-2); stroke-width: 16; stroke-linecap: round; stroke-linejoin: round" />
  {#each pas as p, i (p.moment.id)}
    <g class="pas" role="button" tabindex="0" aria-label={`Moment ${p.rang}, ${MOTS[p.etat]} : ${p.moment.titre}`} onclick={() => onouvrir(p.moment.id)} onkeydown={(e) => touche(e, p.moment.id)}>
      <rect x="0" y={y(i) - 46} width="392" height="80" style="fill: transparent" />
      {@render pierre(i, p.etat, p.rang)}
      <text x="222" y={y(i) - 12} class="titre" class:pale={p.etat === 'ensuite'}>{couper(p.moment.titre, 19)}</text>
      <text x="222" y={y(i) + 9} class="sous" class:alerte={p.aConfirmer}>{couper(sousTitre(p, auj), 27)}</text>
    </g>
  {:else}
    {#each [0, 1, 2] as i (i)}{@render pierre(i, i === 0 ? 'prochain' : 'ensuite', i + 1)}{/each}
    <text x="222" y={y(0) - 12} class="titre">Un premier pas</text>
    <text x="222" y={y(0) + 9} class="sous">Un moment à vivre ensemble</text>
  {/each}
</svg>

<style>
  .pas { cursor: pointer; }
  .pas:focus-visible { outline: 2px solid var(--encre); }
  .numero { text-anchor: middle; font: 500 20px var(--serif); }
  .titre { font: 500 18px var(--serif); fill: var(--encre); }
  .titre.pale, .sous { fill: var(--gris); }
  .sous { font: 12px var(--sans); }
  .sous.alerte { fill: var(--rouge); }
</style>
