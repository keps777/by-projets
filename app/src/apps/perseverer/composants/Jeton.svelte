<script lang="ts">
  // Un pion en volume : (x, y) est le centre de sa base.
  let { x, y, r = 22, h = 16, ton, lettre }: { x: number; y: number; r?: number; h?: number; ton: 'fort' | 'doux' | 'moyen' | 'rouge'; lettre: string } = $props();
  const ry = $derived(r * 0.62);
</script>

<ellipse cx={x + 5} cy={y + 6} rx={r + 2} {ry} fill="var(--ombre)" />
<path d={`M${x - r} ${y}A${r} ${ry} 0 0 0 ${x + r} ${y}L${x + r} ${y - h}L${x - r} ${y - h}Z`} fill={`var(--${ton}-2)`} stroke="var(--arete)" />
<ellipse cx={x} cy={y - h} rx={r} {ry} fill={`var(--${ton}-1)`} stroke="var(--arete)" />
<text class="t" {x} y={y - h + r * 0.28} text-anchor="middle" font-size={Math.round(r * 0.82)}
  fill={ton === 'fort' ? 'var(--sur-fort)' : ton === 'rouge' ? 'var(--sur-rouge)' : 'var(--encre)'}>{lettre}</text>
