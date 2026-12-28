<script lang="ts">
  // La présence des dernières rencontres : une barre chacune, la dernière en rouge (spec §43).
  import type { Rencontre } from '../modele.ts';
  import { jourCourt, jourMots } from '../textes.ts';

  let { rencontres }: { rencontres: Rencontre[] } = $props();
  const dix = $derived(rencontres.slice(-8));
  const max = $derived(Math.max(1, ...dix.map((r) => r.presents.length)));
  const hauteur = (n: number) => Math.max(4, Math.round((n / max) * 130));
  const lu = $derived(`Présence : ${dix.map((r) => `${r.presents.length} le ${jourMots(r.jour)}`).join(', ')}`);
</script>

<svg class="scene" viewBox="0 0 392 184" role="img" aria-label={lu}>
  <rect x="0" y="160" width="392" height="2" fill="var(--trait)" />
  {#each dix as r, i (r.id)}
    {@const x = i * 49 + 6}
    {@const h = hauteur(r.presents.length)}
    <rect {x} y={160 - h} width="36" height={h} rx="7" fill={i === dix.length - 1 ? 'var(--rouge)' : 'var(--encre)'} />
    <text x={x + 18} y={152 - h} text-anchor="middle" font-size="15" font-weight="600" fill="var(--encre)">{r.presents.length}</text>
    <text x={x + 18} y="178" text-anchor="middle" font-size="11" fill="var(--gris)">{jourCourt(r.jour)}</text>
  {/each}
</svg>

<style>
  text { font-family: var(--sans); }
</style>
