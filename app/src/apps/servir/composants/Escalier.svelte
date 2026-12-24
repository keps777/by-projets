<script lang="ts">
  // L'entonnoir en quatre marches qui montent (spec §34), dessiné avec les vrais chiffres et les initiales.
  import Cylindre from './Cylindre.svelte';
  import type { Marche } from '../logique.ts';
  import type { Stade } from '../modele.ts';

  let { marches, pions }: { marches: Marche[]; pions: Partial<Record<Stade, string>> } = $props();

  const HAUTEURS = [46, 82, 126, 170];
  const TONS = ['doux', 'moyen', 'rouge', 'fort'] as const;
  const ENCRES = ['var(--encre)', 'var(--encre)', 'var(--sur-rouge)', 'var(--sur-fort)'];
  const PIONS = ['fort', 'fort', 'fort', 'doux'] as const;
  const description = $derived(`L’escalier : ${marches.map((m) => `${m.n} ${m.libelle}`).join(', ')}`);
</script>

<svg class="scene escalier" viewBox="0 0 392 292" role="img" aria-label={description}>
  <ellipse cx="196" cy="268" rx="190" ry="23" style="fill: var(--sol)" />
  {#each marches as m, i (m.stade)}
    {@const x = 8 + i * 94}
    {@const h = HAUTEURS[i]}
    {@const haut = 262 - h}
    <g style="stroke: var(--arete)" stroke-linejoin="round">
      <path d="M{x} {haut}h80v{h}h-80Z" style="fill: var(--{TONS[i]}-2)" />
      <path d="M{x} {haut}l14 -12h80l-14 12Z" style="fill: var(--{TONS[i]}-1)" />
      <path d="M{x + 80} {haut}l14 -12v{h}l-14 12Z" style="fill: var(--{TONS[i]}-3)" />
    </g>
    <text class="chiffre" class:long={String(m.n).length > 4} x={x + 40} y={haut + 33} style="fill: {ENCRES[i]}">{m.n}</text>
    <text class="libelle" class:ici={i === 2} x={x + 40} y="286">{m.libelle}</text>
    {#if pions[m.stade]}
      <ellipse cx={x + 51} cy={haut - 8} rx="20" ry="11" style="fill: var(--ombre)" />
      <Cylindre cx={x + 46} bas={haut - 14} r={18} ry={11} h={14} ton={PIONS[i]} />
      <text class="initiale" x={x + 46} y={haut - 23} style="fill: var(--{PIONS[i] === 'fort' ? 'sur-fort' : 'encre'})">{pions[m.stade]}</text>
    {/if}
  {/each}
</svg>

<style>
  text { text-anchor: middle; }
  .chiffre { font: 500 28px var(--serif); }
  .chiffre.long { font-size: 21px; }
  .initiale { font: 500 15px var(--serif); }
  .libelle { font: 12px var(--sans); fill: var(--gris); }
  .libelle.ici { fill: var(--encre); }
</style>
