<script lang="ts">
  // Le Cahier en volume (spec §35) : une dalle par rencontre notée (douze au plus à l'image), la dernière en rouge.
  let { nombre }: { nombre: number } = $props();

  const dalles = $derived(Array.from({ length: Math.min(12, nombre) }, (_, i) => ({ x: 46 + [0, 6, -4, 3][i % 4], y: 160 - i * 11, haut: i === Math.min(12, nombre) - 1 })));
  const mots = $derived(nombre > 1 ? 'rencontres gardées' : 'rencontre gardée');
</script>

<svg class="scene" viewBox="0 0 392 190" role="img" aria-label={nombre ? `Une pile : ${nombre} ${mots}` : 'Le Cahier est vide'}>
  <ellipse cx="196" cy="166" rx="180" ry="20" fill="var(--sol)" />
  {#each dalles as d (d.y)}
    {@const ton = d.haut ? 'rouge' : 'doux'}
    <path d={`M${d.x} ${d.y}h160v11h-160Z`} fill={`var(--${ton}-2)`} stroke="var(--arete)" />
    <path d={`M${d.x} ${d.y}l24-16h160l-24 16Z`} fill={`var(--${ton}-1)`} stroke="var(--arete)" />
    <path d={`M${d.x + 160} ${d.y}l24-16v11l-24 16Z`} fill={`var(--${ton}-3)`} stroke="var(--arete)" />
  {/each}
  {#if !nombre}
    <path d="M46 160h160v11H46ZM46 160l24-16h160l-24 16M230 144v11l-24 16" fill="none" stroke="var(--moyen-1)" stroke-dasharray="5 6" />
  {/if}
  <text class="t" x="310" y="112" text-anchor="middle" font-size="64" fill="var(--encre)">{nombre}</text>
  <text x="310" y="136" text-anchor="middle" font-size="12" fill="var(--gris)">{mots}</text>
</svg>

<style>
  svg text { font-family: var(--sans); }
  svg text.t { font-family: var(--serif); font-weight: 500; }
</style>
