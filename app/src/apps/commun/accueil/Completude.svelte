<script lang="ts">
  // La complétude de chaque projet sur un mois : pourcentage, barre, fait sur cible.
  import type { LigneMois } from './mois.ts';

  let { nom, lignes, vide }: { /** « janvier » */ nom: string; lignes: LigneMois[]; /** Quand aucun projet. */ vide: string } = $props();
</script>

<h3 class="rubrique">Projets en {nom}</h3>
{#if lignes.length}
  <div class="carte liste filets">
    {#each lignes as l (l.id)}
      <a href={l.href} aria-label="{l.nom}, {nom} : {l.pct === null ? '' : `${l.pct} %, `}{l.detail}">
        <span class="tete"><span class="nom sf">{l.nom}</span><b>{l.pct === null ? '—' : `${l.pct} %`}</b></span>
        {#if l.pct !== null}<span class="barre" aria-hidden="true"><i style:width="{l.pct}%"></i></span>{/if}
        <span class="petit">{l.detail}</span>
      </a>
    {/each}
  </div>
{:else}
  <p class="discret">{vide}</p>
{/if}

<style>
  h3 { flex: none; margin: 16px 0 8px; font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; }
  .liste { padding-top: 0 !important; padding-bottom: 0 !important; }
  a { display: block; padding: 12px 0; color: var(--encre); text-decoration: none; }
  .tete { display: flex; align-items: baseline; justify-content: space-between; gap: 14px; }
  .nom { font-family: var(--serif); min-width: 0; font-size: 20px; line-height: 1.25; overflow-wrap: anywhere; }
  b { font-family: var(--serif); font-weight: 500; font-size: 30px; line-height: 1; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .barre { display: block; height: 10px; margin: 8px 0 6px; border-radius: 5px; background: var(--trait); overflow: hidden; }
  .barre i { display: block; height: 100%; border-radius: 5px; background: var(--encre); }
  .petit { font-size: 13px; font-variant-numeric: tabular-nums; }
  p { margin: 0; }
</style>
