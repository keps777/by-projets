<script lang="ts">
  // Les jours de prière, en spirale jusqu'à la réponse.
  import { chaine } from '../dessins.ts';
  let { jours }: { jours: number } = $props();
  const points = $derived(chaine(jours));
  const TONS = ['var(--encre)', 'var(--gris)', 'var(--moyen)'];
</script>

<svg viewBox="0 0 340 340" role="img" aria-label="{jours} {jours > 1 ? 'jours' : 'jour'}, puis la réponse">
  {#each points.slice(0, -1) as p, i (i)}<circle cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={p.r.toFixed(1)} fill={TONS[p.ton]} />{/each}
  <circle cx={points[0].x} cy={points[0].y} r="5" fill="var(--papier)" stroke="var(--encre)" stroke-width="1.5" />
  <circle cx="170" cy="170" r="26" fill="var(--encre)" />
  <path d="M159 170l8 8 15-16" fill="none" stroke="var(--papier)" stroke-width="3.5" />
</svg>

<style>
  svg { display: block; width: 100%; max-width: 300px; margin: 0 auto; flex: none; }
</style>
