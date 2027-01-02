<script lang="ts">
  // « Fait aujourd'hui » : une ligne par projet en cours.
  import type { LigneJour } from './mois.ts';

  let { titre = 'Fait aujourd’hui', lignes, vide }: { titre?: string; lignes: LigneJour[]; vide: { href: string; titre: string; sous: string } } = $props();
</script>

<section aria-label={titre}>
  <h2 class="rubrique">{titre}</h2>
  {#if lignes.length}
    <div class="carte liste filets">
      {#each lignes as l (l.id)}
        <a href={l.href} aria-label={l.aria}>
          <span class="corps"><span class="nom sf">{l.nom}</span><span class="petit">{l.sous}</span></span>
          <b class:rien={l.rien}>{l.valeur}</b>
        </a>
      {/each}
    </div>
  {:else}
    <a class="carte rangee" href={vide.href}><span class="corps"><strong>{vide.titre}</strong><span class="petit">{vide.sous}</span></span><span aria-hidden="true">›</span></a>
  {/if}
</section>

<style>
  section { flex: none; margin-top: 20px; }
  h2 { margin: 0 0 8px; font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; }
  .liste { padding-top: 0 !important; padding-bottom: 0 !important; }
  .liste a { display: flex; align-items: center; justify-content: space-between; gap: 14px; min-height: 66px; padding: 8px 0; color: var(--encre); text-decoration: none; }
  .corps { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .nom { font-family: var(--serif); font-size: 20px; line-height: 1.25; overflow-wrap: anywhere; }
  .corps .petit { font-size: 13px; font-variant-numeric: tabular-nums; }
  b { font-family: var(--serif); font-weight: 500; font-size: 30px; white-space: nowrap; font-variant-numeric: tabular-nums; }
  b.rien { color: var(--gris); }
  strong { font-size: 15px; font-weight: 600; }
</style>
