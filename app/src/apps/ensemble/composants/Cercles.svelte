<script lang="ts">
  // Un anneau par projet en cours ; au centre, les personnes engagées.
  let { parts, n }: { parts: number[]; n: number } = $props();
  export const TEINTES = ['var(--encre)', 'var(--gris)', 'var(--moyen)'];
  const rayons = [106, 87, 68];
</script>

<div class="cercles">
  <svg viewBox="0 0 240 240" role="img" aria-label="Avancement des projets en cours">
    {#each rayons as r, i (r)}
      {@const c = 2 * Math.PI * r}
      {#if i < Math.max(1, parts.length)}
        <circle cx="120" cy="120" {r} fill="none" stroke="var(--cadre)" stroke-width="15" />
        {#if parts[i] > 0}<circle cx="120" cy="120" {r} fill="none" stroke={TEINTES[i]} stroke-width="15" stroke-dasharray="{c * parts[i]} {c}" transform="rotate(-90 120 120)" />{/if}
      {/if}
    {/each}
    {#if parts.length}<circle cx="120" cy={120 - rayons[0]} r="9" fill="var(--rouge)" stroke="var(--papier)" stroke-width="3" transform="rotate({360 * parts[0]} 120 120)" />{/if}
  </svg>
  <div><strong>{n}</strong><span>personne{n > 1 ? 's' : ''}</span></div>
</div>

<style>
  .cercles { position: relative; width: 240px; height: 240px; margin: 0 auto 18px; flex: none; }
  svg { display: block; width: 100%; height: 100%; }
  div div { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  strong { font-family: var(--serif); font-weight: 500; font-size: 42px; line-height: 1; }
  span { font-size: 12px; color: var(--gris); }
</style>
