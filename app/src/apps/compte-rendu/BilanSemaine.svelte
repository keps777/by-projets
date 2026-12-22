<script lang="ts">
  // La semaine d'un coup d'œil : huit semaines en colonnes, puis une ligne par point et un rond par jour.
  import type { Jour } from '@core/types.ts';
  import { formatPct } from '../../screens/rapports/syntheses.ts';
  import { libelleJourCourt } from '../../screens/rapports/periodes.ts';
  import Rond from './Rond.svelte';

  interface Ligne { code: string; total: string; ratios: (number | null)[]; tenus: number; comptes: number; serie: number }
  let { pct, envois, semaines, lignes, jours }: {
    pct: number | null; envois: string; semaines: { debut: Jour; ici: boolean; pct: number | null }[]; lignes: Ligne[]; jours: Jour[];
  } = $props();
</script>

<div class="haut">
  <div class="gros">
    <p class="nombre">{pct ?? '—'}{#if pct != null}<small> %</small>{/if}</p>
    <p class="discret">tenus · {envois} envoyés</p>
  </div>
  <figure>
    <div class="colonnes" role="img" aria-label="Huit semaines : {semaines.map((s) => `${libelleJourCourt(s.debut)} ${formatPct(s.pct)}`).join(', ')}">
      {#each semaines as s (s.debut)}
        <span class="colonne" class:ici={s.ici}>
          {#if s.ici && s.pct != null}<span class="valeur">{formatPct(s.pct)}</span>{/if}
          <span class="barre" style:height="{Math.round((s.pct ?? 0) * 0.8) + 3}px"></span>
        </span>
      {/each}
    </div>
    <figcaption>8 semaines</figcaption>
  </figure>
</div>

<div class="tableau">
  <div class="colonne-grille tete" aria-hidden="true">
    <span></span>{#each jours as j, i (j)}<span>{'LMMJVSD'[i]}</span>{/each}<span class="fin">Jours</span>
  </div>
  <ul aria-label="Totaux par point">
    {#each lignes as l (l.code)}
      <li class="colonne-grille" aria-label={l.code}>
        <span class="point">
          <span class="nom"><strong>{l.code}</strong>{#if l.serie > 1}<small>série {l.serie}</small>{/if}</span>
          <span class="total">{l.total}</span>
        </span>
        {#each l.ratios as r, i (i)}<span class="case"><Rond ratio={r} taille={22} /></span>{/each}
        <span class="fin compte">{l.comptes ? `${l.tenus}/${l.comptes}` : '—'}</span>
      </li>
    {/each}
  </ul>
</div>

<style>
  .haut { display: flex; align-items: flex-end; gap: 16px; }
  .gros { flex: none; }
  .gros p { margin: 0; }
  .nombre { font-family: var(--serif); font-size: 62px; line-height: 0.9; white-space: nowrap; }
  .nombre small { font-size: 28px; }
  .gros .discret { font-size: 13px; margin-top: 6px; }
  figure { flex: 1; min-width: 0; margin: 0; }
  .colonnes { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 5px; height: 104px; }
  .colonne { display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 4px; }
  .valeur { font-size: 12px; font-weight: 700; white-space: nowrap; }
  .barre { width: 100%; border-radius: 6px 6px 2px 2px; background: var(--trait); }
  .ici .barre { background: var(--encre); }
  figcaption { font-size: 12px; color: var(--gris); text-align: right; margin-top: 4px; }
  .tableau { padding: 10px 10px 2px 12px; border: 1px solid var(--trait); border-radius: 16px; background: var(--carte-papier); }
  ul { list-style: none; margin: 0; padding: 0; }
  .colonne-grille { display: grid; grid-template-columns: minmax(84px, 1.9fr) repeat(7, minmax(0, 1fr)) 30px; align-items: center; }
  li.colonne-grille { min-height: 52px; padding: 5px 0; border-top: 1px solid var(--cadre); }
  .tete { font-size: 12px; font-weight: 600; color: var(--gris); text-align: center; padding-bottom: 4px; }
  .point { display: flex; flex-direction: column; gap: 2px; min-width: 0; padding-right: 4px; }
  .nom { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 5px; }
  strong { font-size: 13px; overflow-wrap: anywhere; }
  .nom small { font-size: 11px; color: var(--gris); white-space: nowrap; }
  .total { font-size: 12px; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
  .case { display: flex; justify-content: center; }
  .fin { text-align: right; }
  .compte { font-family: var(--serif); font-size: 16px; }
</style>
