<script lang="ts">
  // Huit rendez-vous passés et celui en cours, en neuf arcs autour de l'initiale.
  import type { Anneau } from '../logique.ts';
  let { anneau, lettre, label }: { anneau: Anneau; lettre: string; label: string } = $props();

  const point = (deg: number) => { const a = ((deg - 90) * Math.PI) / 180; return `${(118 + 104 * Math.cos(a)).toFixed(1)} ${(118 + 104 * Math.sin(a)).toFixed(1)}`; };
  // Le rendez-vous en cours est en haut ; les huit passés suivent, du plus ancien au plus récent.
  const arcs = $derived(anneau.parts.map((part, i) => { const c = ((i + 1) % 9) * 40; return { part, d: `M${point(c - 16)}A104 104 0 0 1 ${point(c + 16)}` }; }));
  const COULEURS = { plein: 'var(--encre)', vide: 'var(--trait)', ici: 'var(--rouge)' };
</script>

<div class="anneau">
  <svg viewBox="0 0 236 236" role="img" aria-label={label}>
    {#each arcs as a, i (i)}<path d={a.d} fill="none" stroke={COULEURS[a.part]} stroke-width="18" />{/each}
  </svg>
  <span aria-hidden="true">{lettre}</span>
</div>

<style>
  .anneau { position: relative; width: 236px; height: 236px; margin: 0 auto; flex: none; }
  svg { display: block; width: 100%; height: 100%; overflow: visible; }
  span { position: absolute; left: 40px; top: 40px; width: 156px; height: 156px; border-radius: 78px; background: var(--cadre); display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-weight: 500; font-size: 80px; }
</style>
