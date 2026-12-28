<script lang="ts">
  // Une médaille en relief (SVG) : la tranche, la face, l'emblème de l'agent, un point rouge s'il y a du neuf.
  import { EMBLEMES } from '../emblemes.ts';
  import type { IdAgent } from '../modele.ts';

  let { id, x, y, r = 22, ton = 'doux', neuf = false }: { id: IdAgent; x: number; y: number; r?: number; ton?: 'fort' | 'doux' | 'moyen' | 'rouge'; neuf?: boolean } = $props();
  const h = $derived(Math.max(4, Math.round(r * 0.22)));
  const s = $derived((r * 1.1) / 24);
  const trait = $derived(ton === 'fort' ? 'var(--sur-fort)' : ton === 'rouge' ? 'var(--sur-rouge)' : 'var(--encre)');
</script>

<ellipse cx={x + 3} cy={y + r + h + 2} rx={r * 0.9} ry={r * 0.22} fill="var(--ombre)" />
<circle cx={x} cy={y + h} {r} fill={`var(--${ton}-3)`} stroke="var(--arete)" />
<circle cx={x} cy={y} {r} fill={`var(--${ton}-1)`} stroke="var(--arete)" />
<circle cx={x} cy={y} r={r - Math.max(3, r * 0.12)} fill="none" stroke={`var(--${ton}-2)`} stroke-width="1.5" />
<g transform={`translate(${x - 12 * s} ${y - 12 * s}) scale(${s})`}>
  <path d={EMBLEMES[id]} fill="none" stroke={trait} stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
</g>
{#if neuf}<circle cx={x + r * 0.74} cy={y - r * 0.74} r={Math.max(5, r * 0.2)} fill="var(--rouge-1)" stroke="var(--r-carte)" stroke-width="2" />{/if}
