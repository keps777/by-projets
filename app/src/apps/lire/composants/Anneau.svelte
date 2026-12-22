<script lang="ts">
  // Un projet ou une règle : son anneau, son nom, son avancement.
  let { href, titre, sous, pct }: { href: string; titre: string; sous: string; pct: number } = $props();
  const p = $derived(Math.max(0, Math.min(100, pct)));
</script>

<a class="l-carte" {href}>
  <svg viewBox="0 0 56 56" aria-hidden="true">
    <circle cx="28" cy="28" r="22" />
    <circle class="fait" cx="28" cy="28" r="22" pathLength="100" stroke-dasharray="{p} 100" transform="rotate(-90 28 28)" />
  </svg>
  <span class="l-corps"><span class="l-titre">{titre}</span><span class="l-sur">{sous}</span></span>
  <strong>{p} %</strong>
</a>

<style>
  svg { width: 52px; height: 52px; flex: none; }
  circle { fill: none; stroke: var(--trait); stroke-width: 7; }
  .fait { stroke: var(--milieu); stroke-linecap: round; }
  .l-titre { font-size: 20px; }
  strong { flex: none; font-size: 15px; }
</style>
