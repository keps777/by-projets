<script lang="ts">
  // La réglette des pages : 66 traits, pleins jusqu'à la page atteinte.
  let { page, total, nom = 'Progression' }: { page: number; total: number; nom?: string } = $props();
  const pct = $derived(Math.min(100, Math.round((page / total) * 100)));
  const pleins = $derived(Math.min(66, Math.floor((page / total) * 66)));
</script>

<svg viewBox="0 0 392 30" preserveAspectRatio="none" role="progressbar" aria-label={nom} aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct}>
  {#each Array(66) as _, i (i)}<rect class:plein={i < pleins} x={i * 5.94} y="6" width="3.3" height="18" />{/each}
  {#if page > 0}<rect class="plein" x={Math.min(387, Math.max(0, pleins * 5.94 - 2))} y="0" width="4.5" height="30" />{/if}
</svg>

<style>
  svg { display: block; width: 100%; height: 30px; }
  rect { fill: var(--trait); }
  .plein { fill: var(--encre); }
</style>
