<script lang="ts">
  // Deux qui portent la même charge (spec §35). Rouge tant que ce n'est pas fait, en pointillé quand rien n'est choisi.
  import { initiale } from '../dates.ts';

  let { nom = null, charge = null, fait = false }: { nom?: string | null; charge?: string | null; fait?: boolean } = $props();

  const coupe = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);
  const ton = $derived(fait ? 'fort' : 'rouge');
  const piliers = $derived([{ x: 98, nom: 'Toi', ton: 'fort' }, { x: 294, nom, ton: 'moyen' }]);
  const libelle = $derived(charge && nom ? `Toi et ${nom} portez ensemble : ${charge}${fait ? ', fait' : ''}` : 'Deux piliers attendent une charge à porter ensemble');
</script>

<svg class="scene" viewBox="0 0 392 212" role="img" aria-label={libelle}>
  <ellipse cx="196" cy="182" rx="170" ry="22" fill="var(--sol)" />
  {#each piliers as p (p.x)}
    <ellipse cx={p.x + 6} cy="176" rx="38" ry="15" fill="var(--ombre)" />
    {#if p.nom}
      <path d={`M${p.x - 34} 170A34 14 0 0 0 ${p.x + 34} 170L${p.x + 34} 88L${p.x - 34} 88Z`} fill={`var(--${p.ton}-2)`} stroke="var(--arete)" />
      <ellipse cx={p.x} cy="88" rx="34" ry="14" fill={`var(--${p.ton}-1)`} stroke="var(--arete)" />
      <text class="t" x={p.x} y="132" text-anchor="middle" font-size="30" fill={p.ton === 'fort' ? 'var(--sur-fort)' : 'var(--encre)'}>{initiale(p.nom)}</text>
      <text x={p.x} y="205" text-anchor="middle" font-size="13" font-weight="600" fill="var(--encre)">{coupe(p.nom, 14)}</text>
    {:else}
      <path d={`M${p.x - 34} 88V170A34 14 0 0 0 ${p.x + 34} 170V88`} fill="none" stroke="var(--moyen-1)" stroke-dasharray="4 5" />
      <ellipse cx={p.x} cy="88" rx="34" ry="14" fill="none" stroke="var(--moyen-1)" stroke-dasharray="4 5" />
      <text class="t" x={p.x} y="140" text-anchor="middle" font-size="30" fill="var(--gris)">?</text>
    {/if}
  {/each}
  {#if charge}
    <g class="charge">
      <path d="M52 44H322V88H52Z" fill={`var(--${ton}-2)`} stroke="var(--arete)" stroke-linejoin="round" />
      <path d="M52 44L76 24H346L322 44Z" fill={`var(--${ton}-1)`} stroke="var(--arete)" stroke-linejoin="round" />
      <path d="M322 44L346 24V68L322 88Z" fill={`var(--${ton}-3)`} stroke="var(--arete)" stroke-linejoin="round" />
      <text class="t" x="187" y="73" text-anchor="middle" font-size="19" fill={fait ? 'var(--sur-fort)' : 'var(--sur-rouge)'}>{fait ? '✓ ' : ''}{coupe(charge, 28)}</text>
    </g>
  {:else}
    <path d="M52 44H322V88H52ZM52 44L76 24H346L322 44M346 24V68L322 88" fill="none" stroke="var(--moyen-1)" stroke-dasharray="5 6" stroke-linejoin="round" />
    <text class="t" x="187" y="73" text-anchor="middle" font-size="19" fill="var(--gris)">à choisir</text>
  {/if}
</svg>

<style>
  svg text { font-family: var(--sans); }
  svg text.t { font-family: var(--serif); font-weight: 500; }
  .charge { animation: poser 0.45s cubic-bezier(0.2, 0.7, 0.3, 1.2); }
  @keyframes poser { from { transform: translateY(-20px); opacity: 0; } to { transform: none; opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .charge { animation: none; } }
</style>
