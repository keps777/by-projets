<script lang="ts">
  // Les bulletins et leur avancement du jour : un trait par sujet ; « Prier » lance le chrono dessus.
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { bulletins, themes } from '../magasin.svelte.ts';
  import { lancerChrono } from '../chrono.svelte.ts';
  import { faitsDu } from '../bulletins.ts';
  import { cleBulletin } from '../libre.ts';
  import { themeDe } from '../themes.ts';
  import type { Bulletin } from '../modele.ts';

  let { liste }: { liste?: Bulletin[] } = $props();

  const jour = $derived(aujourdhui());
</script>

<div class="liste">
  {#each liste ?? bulletins() as b (b.id)}
    {@const faits = faitsDu(b, jour)}
    <div class="carte">
      <a href="/priere/bulletin/{b.id}" aria-label="{b.titre} : {faits.length} sur {b.sujets.length} priés aujourd’hui">
        <span class="tete"><span class="nom sf">{b.titre}</span><b>{faits.length === b.sujets.length && b.sujets.length ? '✓ ' : ''}{faits.length}/{b.sujets.length}</b></span>
        <span class="traits" aria-hidden="true">{#each b.sujets as s (s.id)}<i class:fait={faits.includes(s.id)}></i>{/each}</span>
      </a>
      <button type="button" class="prier" aria-label="Prier {b.titre}" onclick={() => lancerChrono(themeDe(b, themes()) ?? cleBulletin(b.id))}>Prier</button>
    </div>
  {/each}
</div>

<style>
  .liste { display: flex; flex-direction: column; gap: 8px; flex: none; }
  .carte { display: flex !important; align-items: center; gap: 12px; padding-right: 12px !important; }
  a { flex: 1; min-width: 0; color: var(--encre); text-decoration: none; }
  .tete { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
  .nom { min-width: 0; font-size: 20px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  b { font-size: 14px; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .traits { display: flex; gap: 2px; margin-top: 10px; }
  .traits i { flex: 1; min-width: 0; height: 6px; border-radius: 3px; background: var(--trait); }
  .traits i.fait { background: var(--encre); }
  .prier { flex: none; min-height: 44px; padding: 0 16px; border-radius: 22px; border: 1px solid var(--encre); background: none; color: var(--encre); font-weight: 600; font-size: 14px; }
</style>
