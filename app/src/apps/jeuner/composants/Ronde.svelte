<script lang="ts">
  // L'année en 52 semaines : les traits longs sont les semaines de jeûne, les losanges les prières exaucées.
  import { surCercle } from '../geometrie.ts';

  let { jeunees, exaucees, courante, total }: { jeunees: Set<number>; exaucees: number[]; courante: number | null; total: number } = $props();

  const semaines = Array.from({ length: 52 }, (_, i) => i);
  const MOIS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const angle = (s: number) => ((s + 0.5) * 360) / 52;
</script>

<svg viewBox="0 0 392 392" role="img" aria-label="Ton année : {jeunees.size} {jeunees.size > 1 ? 'semaines' : 'semaine'} de jeûne, {total} {total > 1 ? 'réponses reçues' : 'réponse reçue'}">
  {#each MOIS as m, i (i)}
    {@const p = surCercle((i + 0.5) * 30, 196, 183)}
    <text class="mois" x={p.x} y={p.y + 4}>{m}</text>
  {/each}
  {#each semaines as s (s)}
    {@const long = jeunees.has(s) || s === courante}
    {@const de = surCercle(angle(s), 196, long ? 124 : 138)}
    {@const a = surCercle(angle(s), 196, long ? 166 : 156)}
    <path class:jeune={jeunees.has(s)} class:ici={s === courante} d="M{de.x} {de.y}L{a.x} {a.y}" />
  {/each}
  {#each [...new Set(exaucees)] as s (s)}
    {@const p = surCercle(angle(s), 196, 108)}
    <rect x={p.x - 4.5} y={p.y - 4.5} width="9" height="9" transform="rotate(45 {p.x} {p.y})" />
  {/each}
  <circle cx="196" cy="196" r="90" />
  {#if total}
    <text class="grand" x="196" y="208">{total}</text>
    <text class="sous" x="196" y="240">{total > 1 ? 'réponses reçues' : 'réponse reçue'}</text>
  {:else}
    <text class="annee" x="196" y="200">Jour après jour</text>
    <text class="sous" x="196" y="226">ton année se dessine</text>
  {/if}
</svg>

<style>
  svg { display: block; width: 100%; max-width: 392px; height: auto; margin: 0 auto; }
  path { stroke: var(--gris); stroke-width: 2.5; stroke-linecap: round; }
  path.jeune { stroke: var(--encre); stroke-width: 6; }
  path.ici { stroke: var(--rouge); stroke-width: 6; }
  rect { fill: var(--encre); }
  circle { fill: none; stroke: var(--trait); stroke-width: 1.5; }
  text { text-anchor: middle; fill: var(--gris); }
  .mois { font-size: 12px; }
  .grand { font-family: var(--serif); font-size: 92px; font-weight: 500; fill: var(--encre); }
  .sous { font-size: 13px; }
  .annee { font-family: var(--serif); font-size: 24px; fill: var(--encre); }
</style>
