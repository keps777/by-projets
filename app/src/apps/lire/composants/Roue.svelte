<script lang="ts">
  // La roue des cinq minutes : question, idée, trois points, parole, ton pas. La partie en cours passe au rouge.
  import { arc } from '../formes.ts';
  import type { Partie } from '../memoire.ts';
  import { minutesSecondes } from '../memoire.ts';
  let { plan, ecoule = null }: { plan: Partie[]; ecoule?: number | null } = $props();
  // Les trois idées ne font qu'un arc.
  const arcs = $derived([
    { de: plan[0].de, a: plan[0].a, nom: 'Question', ton: 0, x: 193, y: 23, ancre: 'middle' },
    { de: plan[1].de, a: plan[1].a, nom: 'Idée', ton: 1, x: 281, y: 111, ancre: 'start' },
    { de: plan[2].de, a: plan[4].a, nom: '3 points', ton: 2, x: 150, y: 292, ancre: 'middle' },
    { de: plan[5].de, a: plan[5].a, nom: 'Parole', ton: 1, x: 19, y: 111, ancre: 'end' },
    { de: plan[6].de, a: plan[6].a, nom: 'Ton pas', ton: 0, x: 107, y: 23, ancre: 'middle' }
  ]);
  const reste = $derived(ecoule === null ? null : 300 - ecoule);
</script>

<div class="roue">
<svg viewBox="-46 -2 392 304" role="img" aria-label="Plan de cinq minutes : question, idée, trois points, parole, ton pas">
  {#each arcs as x (x.nom)}
    {@const ici = ecoule !== null && ecoule >= x.de && ecoule < x.a}
    <path class="ton{x.ton}" class:ici d={arc(x.de, x.a)} />
    <text class:ici x={x.x} y={x.y} text-anchor={x.ancre}>{x.nom}</text>
  {/each}
  <circle cx="150" cy="150" r="80" />
  {#if reste === null}
    <text class="centre" x="150" y="158" text-anchor="middle">5</text>
    <text class="sous" x="150" y="188" text-anchor="middle">minutes</text>
  {/if}
</svg>
{#if reste !== null}<p class="compte" role="timer">{reste <= 0 ? 'Fini' : minutesSecondes(reste)}</p>{/if}
</div>

<style>
  svg { display: block; width: 100%; }
  path { fill: none; stroke-width: 26; }
  path.ton0 { stroke: var(--encre); }
  path.ton1 { stroke: var(--gris); }
  path.ton2 { stroke: var(--milieu); }
  path.ici { stroke: var(--rouge); }
  text { fill: var(--gris); font-size: 13px; font-weight: 600; }
  text.ici { fill: var(--rouge); }
  circle { fill: var(--carte-papier); stroke: var(--trait); }
  .centre { fill: var(--encre); font-family: var(--serif); font-size: 80px; font-weight: 500; }
  .sous { font-size: 14px; font-weight: 500; }
  /* Le temps restant se pose au centre de la roue (à 50 % de la largeur et de la hauteur du dessin). */
  .roue { position: relative; width: min(100%, 44dvh); margin: 0 auto; }
  .compte { position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%); margin: 0; text-align: center; font-family: var(--serif); font-size: 46px; font-variant-numeric: tabular-nums; }
</style>
