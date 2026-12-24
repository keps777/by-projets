<script lang="ts">
  // La pile du cahier : une tranche par conversation (les douze dernières), couleur selon la suite (spec §34).
  import { SUITES, type Conversation, type Suite } from '../modele.ts';

  /** Les plus récentes d'abord. */
  let { liste }: { liste: Conversation[] } = $props();
  const TONS: Record<Suite, string> = { continuer: 'fort', question: 'rouge', attendre: 'moyen' };
  const tranches = $derived(liste.slice(0, 12).reverse());
  const description = $derived(liste.length
    ? `La pile du cahier : ${SUITES.map((s) => `${liste.filter((c) => c.suite === s.id).length} « ${s.nom} »`).join(', ')}`
    : 'La pile du cahier, encore vide');
</script>

<svg class="scene pile-cahier" viewBox="0 0 392 182" role="img" aria-label={description}>
  <ellipse cx="196" cy="162" rx="180" ry="19" style="fill: var(--sol)" />
  <g stroke-linejoin="round" style="stroke: var(--arete)">
    {#each tranches as c, i (c.id)}
      {@const y = 160 - (i + 1) * 10}
      {@const x = 52 + [0, 8, -5, 4][i % 4]}
      {@const ton = TONS[c.suite]}
      <path d="M{x} {y}h150v10h-150Z" style="fill: var(--{ton}-2)" />
      <path d="M{x} {y}l30 -20h150l-30 20Z" style="fill: var(--{ton}-1)" />
      <path d="M{x + 150} {y}l30 -20v10l-30 20Z" style="fill: var(--{ton}-3)" />
    {/each}
    {#if !liste.length}
      <path d="M52 150h150v10h-150ZM52 150l30 -20h150l-30 20ZM202 150l30 -20v10l-30 20Z" style="fill: none" stroke-dasharray="4 5" />
    {/if}
  </g>
  <text class="total" x="318" y="112">{liste.length}</text>
  <text class="legende" x="318" y="136">{liste.length > 1 ? 'conversations' : 'conversation'}</text>
</svg>

<style>
  text { text-anchor: middle; }
  .total { font: 500 52px var(--serif); fill: var(--encre); }
  .legende { font: 12px var(--sans); fill: var(--gris); }
</style>
