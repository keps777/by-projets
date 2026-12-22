<script lang="ts">
  // L'état d'un point en un petit rond, à l'encre seule : plein (tenu), arc (commencé), vide (rien), pointillé (sans mesure ou à venir).
  import { etatPoint, LIBELLE_ETAT } from './logique.ts';
  let { ratio, taille = 18 }: { ratio: number | null; taille?: number } = $props();
  const etat = $derived(etatPoint(ratio));
  const tour = 2 * Math.PI * 9;
</script>

<svg class={etat} width={taille} height={taille} viewBox="0 0 24 24" role="img" aria-label={LIBELLE_ETAT[etat]}>
  <circle class="fond" cx="12" cy="12" r="9" />
  {#if etat === 'commence'}<circle class="arc" cx="12" cy="12" r="9" stroke-dasharray="{(tour * (ratio ?? 0)).toFixed(1)} {tour.toFixed(1)}" transform="rotate(-90 12 12)" />{/if}
</svg>

<style>
  svg { display: block; flex: none; }
  .fond { fill: none; stroke: var(--gris); stroke-width: 2; }
  .tenu .fond { fill: var(--encre); stroke: var(--encre); }
  .commence .fond { stroke: var(--trait); }
  .libre .fond { stroke: var(--trait); stroke-dasharray: 2 3; }
  .arc { fill: none; stroke: var(--encre); stroke-width: 3.5; }
</style>
