<script lang="ts">
  // Le mois au calendrier : la mesure de chaque jour. Les flèches remontent les mois passés.
  import type { Snippet } from 'svelte';
  import { ajouterJours, moisDe, moisSuivant, premierDuMois } from '@core/dates.ts';
  import type { Jour, Mois } from '@core/types.ts';
  import { grille, type CaseMois } from './mois.ts';

  let { auj, total, detail, caseDe, legende = '', choisi = $bindable(null), children }: {
    auj: Jour;
    /** Le total et sa précision, pour le mois montré. */ total: (mois: Mois) => string; detail: (mois: Mois) => string;
    caseDe: (jour: Jour) => CaseMois;
    legende?: string | ((mois: Mois) => string);
    choisi?: Mois | null;
    /** Sous le calendrier : la complétude des projets du mois montré. */ children?: Snippet<[Mois, string]>;
  } = $props();

  const mois = $derived(choisi ?? moisDe(auj));
  const courant = $derived(mois >= moisDe(auj));
  const cases = $derived(grille(mois).map((j) => (j ? { j, c: j > auj ? null : caseDe(j) } : null)));
  const note = $derived(typeof legende === 'function' ? legende(mois) : legende);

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
    <p class="total"><b class="sf">{total(mois)}</b><span>{detail(mois)}</span></p>
    <div class="cal">
      {#each ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as l, i (i)}<span class="lettre" aria-hidden="true">{l}</span>{/each}
      {#each cases as k, i (k?.j ?? i)}
        {#if !k}<span></span>
        {:else if !k.c}<span class="case futur"><small>{Number(k.j.slice(8))}</small></span>
        {:else}
          <a class="case {k.c.niveau}" class:ici={k.j === auj} href={k.c.href} aria-label={k.c.aria}>
            <small>{Number(k.j.slice(8))}</small>
            <b>{k.c.texte}</b>
            {#if k.c.niveau === 'partiel' && k.c.part != null}<i aria-hidden="true" style:width="{Math.max(12, Math.round(k.c.part * 100))}%"></i>{/if}
          </a>
        {/if}
      {/each}
    </div>
    {#if note}<p class="petit legende">{note}</p>{/if}
  </div>

  {@render children?.(mois, titre.split(' ')[0].toLowerCase())}
</section>

<style>
  section { flex: none; margin-top: 20px; }
  .tete { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
  h2 { margin: 0; font-size: 24px; }
  .rond:disabled { opacity: 0.35; }
  .carte { padding: 12px 10px !important; }
  .total { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 12px; margin: 0 6px 10px; }
  .total b { font-family: var(--serif); font-weight: 500; font-size: 40px; line-height: 1; white-space: nowrap; font-variant-numeric: tabular-nums; }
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
