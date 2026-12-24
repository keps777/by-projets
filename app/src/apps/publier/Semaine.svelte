<script lang="ts">
  // La semaine en blocs : publié (haut), aujourd'hui (rouge), rien (plat). Toucher un jour le coche.
  import { JOURS_LONGS } from '@core/dates.ts';
  import type { JourSemaine } from '../portails/publier.ts';

  let { jours, oncocher }: { jours: JourSemaine[]; oncocher: (jour: string) => void } = $props();
  const label = $derived.by(() => {
    const faits = jours.map((j, i) => (j.publie ? JOURS_LONGS[i] : '')).filter(Boolean);
    return faits.length ? `Ta semaine : publié ${faits.join(', ')}` : 'Ta semaine : rien de publié pour le moment';
  });
  const appui = (e: KeyboardEvent, j: string) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); oncocher(j); } };
</script>

{#snippet bloc(x: number, hauteur: number, teinte: string)}
  <path class="{teinte}-2" d="M{x} {56 - hauteur}h36v{hauteur}h-36z" />
  <path class="{teinte}-1" d="M{x} {56 - hauteur}l10-8h36l-10 8z" />
  <path class="{teinte}-3" d="M{x + 36} {56 - hauteur}l10-8v{hauteur}l-10 8z" />
{/snippet}

<svg class="scene" viewBox="0 0 392 78" role="group" aria-label={label}>
  {#each jours as j, i (j.jour)}
    {@const x = 8 + i * 55}
    {#if j.aVenir}
      {@render bloc(x, 6, 'doux')}
      <text class="gris" x={x + 18} y="74" text-anchor="middle" font-size="12">{j.initiale}</text>
    {:else}
      <g role="button" tabindex="0" aria-label="Publié {JOURS_LONGS[i]}" aria-pressed={j.publie} onclick={() => oncocher(j.jour)} onkeydown={(e) => appui(e, j.jour)}>
        <rect class="zone" x={x - 4} y="0" width="54" height="78" />
        {@render bloc(x, j.publie ? 34 : j.ici ? 22 : 6, j.publie ? 'fort' : j.ici ? 'rouge' : 'doux')}
        <text class:gris={!j.ici} x={x + 18} y="74" text-anchor="middle" font-size="12" font-weight={j.ici ? 700 : 400}>{j.initiale}</text>
      </g>
    {/if}
  {/each}
</svg>

<style>
  .scene .zone { fill: transparent; stroke: none; }
</style>
