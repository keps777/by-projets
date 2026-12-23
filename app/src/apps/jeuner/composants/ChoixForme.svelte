<script lang="ts">
  // De quoi jeûner : de la nourriture (trois formes bornées) ou autre chose, au même rang.
  import { arc } from '../geometrie.ts';
  import { estNourriture, FORMES, FORMES_REPAS, PRUDENCE, SANS_SUGGERES, type Forme } from '../modele.ts';

  let { forme = $bindable(), quoi = $bindable() }: { forme: Forme; quoi: string } = $props();

  let dernierRepas = $state<Forme>((() => (forme === 'autre' ? 'repas' : forme))());
  const nourriture = $derived(estNourriture(forme));

  function choisirRepas(f: Forme) { forme = f; dernierRepas = f; }

  const TRACES: Record<Forme, [number, number]> = { repas: [0.5, 0.58], '15h': [0, 0.75], '18h': [0, 1], autre: [0, 1] };
  const reperes = [[6, 0], [9, 0.25], [12, 0.5], [15, 0.75], [18, 1]];
  const lieu = (t: number) => ({ x: 196 - 136 * Math.cos(Math.PI * t), y: 188 - 136 * Math.sin(Math.PI * t) });
</script>

<div class="deux-voies" role="group" aria-label="De quoi jeûner">
  <button type="button" aria-pressed={nourriture} onclick={() => choisirRepas(dernierRepas)}>
    <b>De nourriture</b><span>Un repas ou une journée, en buvant de l’eau</span>
  </button>
  <button type="button" aria-pressed={!nourriture} onclick={() => (forme = 'autre')}>
    <b>D’autre chose</b><span>Écrans, réseaux, séries… Le bon choix si tu ne dois pas sauter de repas</span>
  </button>
</div>

{#if nourriture}
  <div class="cadran">
    <svg viewBox="0 0 392 200" aria-hidden="true">
      <path class="voie" d={arc(0, 1, 196, 188, 170)} />
      <path class="choisie" d={arc(TRACES[forme][0], TRACES[forme][1], 196, 188, 170)} />
      {#each reperes as [h, t] (h)}
        {@const p = lieu(t)}
        <text x={p.x} y={p.y + 4}>{h} h</text>
      {/each}
    </svg>
    <div class="grand" aria-live="polite"><span>{FORMES[forme].grand}</span><small>{FORMES[forme].detail}</small></div>
  </div>
  <div class="choix" role="group" aria-label="Forme">
    {#each FORMES_REPAS as f (f)}<button type="button" aria-pressed={forme === f} onclick={() => choisirRepas(f)}>{FORMES[f].nom}</button>{/each}
  </div>
  <p class="prudence">{PRUDENCE}</p>
{:else}
  <p class="rubrique etiq">De quoi te prives-tu ?</p>
  <div class="exemples" role="group" aria-label="Exemples">
    {#each SANS_SUGGERES as s (s)}<button type="button" class="puce" aria-pressed={quoi === s} onclick={() => (quoi = s)}>{s}</button>{/each}
  </div>
  <input class="champ libre" aria-label="Ce dont tu te prives" placeholder="Ou écris-le : mon téléphone le soir…" maxlength="40" bind:value={quoi} />
  <p class="discret note">Pendant la journée, chaque fois que l’envie vient, prends ce temps pour prier.</p>
{/if}

<style>
  .deux-voies { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .deux-voies button { display: flex; flex-direction: column; gap: 6px; padding: 16px 14px; border-radius: 16px; border: 1px solid var(--trait); background: var(--carte-papier); color: var(--encre); text-align: left; font-size: 13px; line-height: 1.4; }
  .deux-voies b { font-family: var(--serif); font-weight: 500; font-size: 20px; }
  .deux-voies span { color: var(--gris); }
  .deux-voies button[aria-pressed='true'] { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .deux-voies button[aria-pressed='true'] span { color: var(--papier); }
  .cadran { position: relative; margin: 18px 0 14px; }
  svg { display: block; width: 100%; }
  .voie { fill: none; stroke: var(--trait); stroke-width: 22; }
  .choisie { fill: none; stroke: var(--encre); stroke-width: 22; }
  text { font-size: 13px; fill: var(--gris); text-anchor: middle; }
  .grand { position: absolute; left: 0; right: 0; bottom: 4px; display: flex; flex-direction: column; align-items: center; }
  .grand span { font-family: var(--serif); font-size: 48px; line-height: 1; }
  .grand small { font-size: 13px; color: var(--gris); margin-top: 6px; }
  .libre { margin-top: 12px; }
  .note { margin: 12px 0 0; line-height: 1.5; }
</style>
