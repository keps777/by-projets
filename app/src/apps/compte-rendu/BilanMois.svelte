<script lang="ts">
  // Le mois en calendrier (un anneau par jour, un trait sous les jours envoyés), puis une tuile par point.
  import { jourSemaine } from '@core/dates.ts';
  import type { Jour } from '@core/types.ts';
  import type { JourCalcule } from '../../screens/rapports/syntheses.ts';
  import { libelleJourLong } from '../../screens/rapports/periodes.ts';
  import { etat } from './etat.svelte.ts';

  interface Ligne { code: string; total: string; tenus: number; comptes: number; serie: number }
  let { pct, envois, jours, lignes, aujourdhui }: { pct: number | null; envois: string; jours: JourCalcule[]; lignes: Ligne[]; aujourdhui: Jour } = $props();

  const TOUR = 2 * Math.PI * 19;
  const part = (j: JourCalcule) => (j.comptes ? j.atteints / j.comptes : 0);
</script>

<p class="gros"><span class="nombre">{pct ?? '—'}{pct == null ? '' : ' %'}</span><span class="discret">des points tenus · {envois} envoyés <span class="trait" aria-hidden="true"></span></span></p>

{#snippet anneau(j: JourCalcule)}
  <svg viewBox="0 0 46 46" aria-hidden="true" class:futur={j.futur} class:plein={!j.futur && part(j) >= 1}>
    <circle class="fond" cx="23" cy="23" r="19" />
    {#if !j.futur && part(j) > 0 && part(j) < 1}<circle class="arc" cx="23" cy="23" r="19" stroke-dasharray="{(TOUR * part(j)).toFixed(1)} {TOUR.toFixed(1)}" transform="rotate(-90 23 23)" />{/if}
    {#if j.jour === aujourdhui}<circle class="ici" cx="23" cy="23" r="13" />{/if}
    <text x="23" y="28" text-anchor="middle" class:sur={j.jour === aujourdhui}>{Number(j.jour.slice(8))}</text>
  </svg>
  <span class="envoi" class:parti={etat.envoyes.has(j.jour)}></span>
{/snippet}

<div class="calendrier">
  {#each 'LMMJVSD' as l, i (i)}<span class="entete" aria-hidden="true">{l}</span>{/each}
  {#each Array(jourSemaine(jours[0].jour)) as _, i (i)}<span></span>{/each}
  {#each jours as j (j.jour)}
    {#if j.futur}
      <span class="jour">{@render anneau(j)}</span>
    {:else}
      <a class="jour" href="/compte-rendu/jour/{j.jour}" aria-label="{libelleJourLong(j.jour)} : {j.atteints} sur {j.comptes}{etat.envoyes.has(j.jour) ? ', envoyé' : ''}">{@render anneau(j)}</a>
    {/if}
  {/each}
</div>
<p class="aide">Touche un jour pour l’ouvrir</p>

<ul aria-label="Totaux par point">
  {#each lignes as l (l.code)}
    <li aria-label={l.code}>
      <span class="entete-tuile"><strong>{l.code}</strong><span>{l.comptes ? `${l.tenus}/${l.comptes} j` : '—'}</span></span>
      <span class="total">{l.total}</span>
      <span class="serie">{l.serie > 1 ? `série ${l.serie}` : ''}</span>
    </li>
  {/each}
</ul>

<style>
  .gros { margin: 0; display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px 14px; }
  .nombre { font-family: var(--serif); font-size: 52px; line-height: 1; }
  .gros .discret { font-size: 13px; }
  .trait, .envoi { display: inline-block; width: 14px; height: 4px; border-radius: 2px; }
  .trait { background: var(--encre); vertical-align: middle; margin-left: 4px; }
  .calendrier { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px 6px; justify-items: center; }
  .entete { font-size: 12px; font-weight: 600; color: var(--gris); }
  .jour { display: flex; flex-direction: column; align-items: center; gap: 2px; width: 100%; max-width: 44px; color: var(--encre); }
  svg { width: 100%; }
  .fond { fill: none; stroke: var(--trait); stroke-width: 4; }
  .futur .fond { stroke-width: 1.5; stroke-dasharray: 2 4; }
  .plein .fond { fill: var(--encre); stroke: var(--encre); }
  .arc { fill: none; stroke: var(--encre); stroke-width: 4; }
  .ici { fill: var(--rouge); }
  text { font-family: var(--sans); font-size: 14px; font-weight: 600; fill: var(--encre); }
  .futur text { fill: var(--gris); }
  .plein text { fill: var(--papier); }
  text.sur { fill: var(--papier); }
  .envoi.parti { background: var(--encre); }
  .aide { margin: -6px 0 0; text-align: center; font-size: 12px; color: var(--gris); }
  ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  li { display: flex; flex-direction: column; gap: 2px; min-width: 0; padding: 9px 10px; border: 1px solid var(--trait); border-radius: 16px; background: var(--carte-papier); }
  .entete-tuile { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 2px 6px; font-size: 12px; color: var(--gris); }
  strong { color: var(--encre); overflow-wrap: anywhere; }
  .total { font-family: var(--serif); font-size: 17px; overflow-wrap: anywhere; }
  .serie { font-size: 12px; color: var(--gris); min-height: 15px; }
</style>
