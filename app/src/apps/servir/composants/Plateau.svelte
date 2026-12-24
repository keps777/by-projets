<script lang="ts">
  // Le plateau : quatre postes, un palet par épisode à son étape (spec §34).
  import Cylindre from './Cylindre.svelte';
  import { ETAPES, type Etape } from '../modele.ts';

  let { comptes, vue }: { comptes: number[]; vue: Etape | null } = $props();
  const TONS = ['doux', 'moyen', 'rouge', 'fort'] as const;
  const description = $derived(`Le plateau : ${ETAPES.map((e, i) => `${e} ${comptes[i]}`).join(', ')}`);
</script>

<svg class="scene plateau" viewBox="0 0 392 166" role="img" aria-label={description}>
  <ellipse cx="196" cy="128" rx="192" ry="30" style="fill: var(--sol)" />
  {#each ETAPES as nom, i (nom)}
    {@const cx = 50 + i * 98}
    <Cylindre {cx} bas={118} r={40} ry={17} h={14} ton="doux" />
    {#each { length: Math.min(5, comptes[i]) } as _, k (k)}
      <Cylindre {cx} bas={104 - k * 17} r={28} ry={12} h={13} ton={TONS[i]} />
    {/each}
    {#if !comptes[i]}<ellipse {cx} cy="104" rx="28" ry="12" class="vide" />{/if}
    {#if comptes[i] > 5}<text class="trop" x={cx} y="14">{comptes[i]}</text>{/if}
    <text class="poste" class:ici={vue === i} x={cx} y="158">{nom}</text>
  {/each}
</svg>

<style>
  text { text-anchor: middle; }
  .vide { fill: none; stroke: var(--arete); stroke-dasharray: 4 5; }
  .poste { font: 600 13px var(--sans); fill: var(--gris); }
  .poste.ici { fill: var(--encre); }
  .trop { font: 500 16px var(--serif); fill: var(--encre); }
</style>
