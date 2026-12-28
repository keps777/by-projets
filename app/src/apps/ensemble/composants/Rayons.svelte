<script lang="ts">
  // Un soleil autour du nombre de jours.
  let { jours }: { jours: number } = $props();
  const rayons = Array.from({ length: 48 }, (_, i) => {
    const a = (i * Math.PI) / 24, long = i % 4 === 0 ? 158 : i % 2 === 0 ? 138 : 126;
    const p = (r: number) => `${(196 + r * Math.cos(a)).toFixed(1)} ${(160 + r * Math.sin(a)).toFixed(1)}`;
    return { d: `M${p(108)}L${p(long)}`, fort: i % 4 === 0 };
  });
</script>

<div class="soleil">
  <svg viewBox="0 0 392 320" role="img" aria-label="{jours} jour{jours > 1 ? 's' : ''}">
    <g>{#each rayons as r, i (i)}<path d={r.d} stroke={r.fort ? 'var(--encre)' : 'var(--moyen)'} stroke-width="2" stroke-linecap="round" />{/each}</g>
    <circle cx="196" cy="160" r="86" fill="var(--encre)" />
  </svg>
  <div aria-hidden="true"><strong>{jours}</strong><span>jour{jours > 1 ? 's' : ''}</span></div>
</div>

<style>
  .soleil { position: relative; width: 100%; max-width: 360px; margin: 0 auto; flex: none; }
  svg { display: block; width: 100%; height: auto; overflow: visible; }
  g { transform-origin: 196px 160px; animation: tourne 120s linear infinite; }
  @keyframes tourne { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { g { animation: none; } }
  div div { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--papier); }
  strong { font-family: var(--serif); font-weight: 500; font-size: 62px; line-height: 1; }
  span { font-size: 13px; font-weight: 600; }
</style>
