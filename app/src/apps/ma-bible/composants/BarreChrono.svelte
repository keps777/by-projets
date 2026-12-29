<script lang="ts">
  // Le chrono de lecture (spec §38), toujours sous les yeux : la séance, le chapitre, la journée.
  import { lecteur, secondesDuJour } from '../chrono.svelte.ts';

  const deux = (n: number) => String(n).padStart(2, '0');
  function horloge(secondes: number): string {
    const s = Math.floor(secondes), h = Math.floor(s / 3600);
    return `${h ? `${h}:` : ''}${deux(Math.floor((s % 3600) / 60))}:${deux(s % 60)}`;
  }
  const arrete = $derived(lecteur.pause || lecteur.veille);
  const jour = $derived(Math.floor(secondesDuJour() / 60));
</script>

<div class="chrono" class:arrete>
  <p class="temps" role="timer" aria-label="Chrono de lecture">{horloge(lecteur.seance)}</p>
  <p class="detail">
    <span>Ce chapitre <b>{horloge(lecteur.chapitre)}</b></span>
    <span>{lecteur.veille && !lecteur.pause ? 'En veille : touche l’écran' : `Aujourd’hui ${jour} min`}</span>
  </p>
  <button type="button" aria-label={lecteur.pause ? 'Reprendre le chrono' : 'Mettre le chrono en pause'} onclick={() => lecteur.basculer()}>
    {#if lecteur.pause}
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5l12 7-12 7z" /></svg>
    {:else}
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
    {/if}
  </button>
</div>

<style>
  .chrono { position: sticky; top: 0; z-index: 2; display: flex; align-items: center; gap: 14px; margin-bottom: 18px; padding: 10px 10px 10px 16px; border-radius: 18px; border: 1px solid var(--r-bord); background: var(--papier); box-shadow: 0 5px 0 var(--r-tranche), 0 12px 18px -8px var(--papier); }
  .temps { margin: 0; font-family: var(--serif); font-size: 34px; line-height: 1; font-variant-numeric: tabular-nums; }
  .arrete .temps { color: var(--gris); }
  .detail { flex: 1; min-width: 0; margin: 0; display: flex; flex-direction: column; font-size: 12px; color: var(--gris); font-variant-numeric: tabular-nums; }
  .detail b { color: var(--encre); }
  button { flex: none; width: 46px; height: 46px; padding: 0; border-radius: 23px; border: 1px solid var(--encre); background: none; color: var(--encre); display: inline-flex; align-items: center; justify-content: center; }
  .arrete button { background: var(--encre); color: var(--papier); }
</style>
