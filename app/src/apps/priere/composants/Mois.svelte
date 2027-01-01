<script lang="ts">
  // Le mois : le temps de chaque jour au calendrier, puis la complétude de chaque projet sur ce mois.
  import { ajouterJours, moisDe, moisSuivant, premierDuMois } from '@core/dates.ts';
  import type { Mois } from '@core/types.ts';
  import CompletionMois from './CompletionMois.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { parJourVif } from '../magasin.svelte.ts';
  import { objectifs } from '../objectifs-ll.svelte.ts';
  import { bilanMois, butDuJour, caseJour, dureeCourte, grille, joursPries } from '../mois.ts';
  import { duree } from '../logique.ts';
  import { jourCourt } from '../etat.svelte.ts';

  const jour = $derived(aujourdhui());
  let choisi = $state<Mois | null>(null);
  const mois = $derived(choisi ?? moisDe(jour));
  const courant = $derived(mois >= moisDe(jour));
  const temps = $derived(parJourVif());
  const suivis = $derived(objectifs());
  const bilan = $derived(bilanMois(temps, mois, jour));
  const cases = $derived(grille(mois).map((j) => (j ? { j, ...caseJour(temps, j, butDuJour(suivis, j)) } : null)));
  const avecBut = $derived(cases.some((c) => c && c.part !== null && c.j <= jour));

  const format = new Intl.DateTimeFormat('fr-CA', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const titre = $derived(format.format(new Date(`${mois}-15T12:00:00Z`)).replace(/^./, (c) => c.toUpperCase()));
</script>

<section aria-label="Le mois">
  <div class="tete">
    <button type="button" class="rond" aria-label="Mois précédent" onclick={() => (choisi = moisDe(ajouterJours(premierDuMois(mois), -1)))}>‹</button>
    <h2>{titre}</h2>
    <button type="button" class="rond" aria-label="Mois suivant" disabled={courant} onclick={() => (choisi = moisSuivant(mois))}>›</button>
  </div>

  <div class="carte">
    <p class="total"><b class="sf">{duree(bilan.secondes)}</b><span>{joursPries(bilan.jours)} sur {bilan.sur}</span></p>
    <div class="cal">
      {#each ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as l, i (i)}<span class="lettre" aria-hidden="true">{l}</span>{/each}
      {#each cases as c, i (c?.j ?? i)}
        {#if !c}<span></span>
        {:else if c.j > jour}<span class="case futur"><small>{Number(c.j.slice(8))}</small></span>
        {:else}
          <a class="case {c.niveau}" class:ici={c.j === jour} href="/priere/journee/{c.j}"
            aria-label="{jourCourt(c.j)} : {duree(c.secondes)}{c.part === null ? '' : c.niveau === 'plein' ? ', objectif atteint' : ', objectif pas atteint'}">
            <small>{Number(c.j.slice(8))}</small>
            <b>{dureeCourte(c.secondes)}</b>
            {#if c.niveau === 'partiel'}<i aria-hidden="true" style:width="{Math.max(12, Math.round((c.part ?? 0) * 100))}%"></i>{/if}
          </a>
        {/if}
      {/each}
    </div>
    {#if avecBut}<p class="petit legende">Case pleine : objectif du jour atteint.</p>{/if}
  </div>

  <CompletionMois {mois} nom={titre.split(' ')[0].toLowerCase()} {temps} />
</section>

<style>
  section { flex: none; margin-top: 20px; }
  .tete { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
  h2 { margin: 0; font-size: 24px; }
  .rond:disabled { opacity: 0.35; }
  .carte { padding: 12px 10px !important; }
  .total { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 12px; margin: 0 6px 10px; }
  .total b { font-weight: 500; font-size: 40px; line-height: 1; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .total span { font-size: 15px; }
  .cal { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; }
  .lettre { text-align: center; font-size: 11px; font-weight: 600; color: var(--gris); padding-bottom: 2px; }
  .case { position: relative; min-height: 52px; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 10px; border: 1px solid var(--trait); color: var(--encre); text-decoration: none; overflow: hidden; }
  .case small { font-size: 11px; line-height: 1.2; color: var(--gris); }
  .case b { min-height: 19px; font-size: 14px; line-height: 19px; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .futur { border-color: transparent; }
  .futur small { opacity: 0.55; }
  .plein { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .plein small { color: var(--papier); opacity: 0.7; }
  .partiel { border-color: var(--encre); }
  .case i { position: absolute; left: 0; bottom: 0; height: 5px; background: var(--encre); }
  .ici { border: 2.5px solid var(--rouge); }
  .legende { margin: 8px 6px 0; }
</style>
