<script lang="ts">
  // Palet ou pion en relief : `bas` est le centre de la base.
  let { cx, bas, r, ry, h, ton }: { cx: number; bas: number; r: number; ry: number; h: number; ton: 'fort' | 'doux' | 'moyen' | 'rouge' } = $props();
</script>

<path d="M{cx - r} {bas}A{r} {ry} 0 0 0 {cx + r} {bas}L{cx + r} {bas - h}L{cx - r} {bas - h}Z" style="fill: var(--{ton}-2); stroke: var(--arete)" />
<ellipse {cx} cy={bas - h} rx={r} {ry} style="fill: var(--{ton}-1); stroke: var(--arete)" />
