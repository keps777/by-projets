<script lang="ts">
  // Le temps fait sur 24 h, le repère de l'heure, les points gagnés.
  import type { Jour } from '@core/types.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { ajouterRetraiteFaite, retraitesDu } from '../../priere/retraites-ll.svelte.ts';
  import type { Journee } from '../depot.ts';
  import { dureeDite, heureDite } from '../logique.ts';

  let { j, jour, minutes }: { j: Journee; jour: Jour; minutes: number } = $props();
  const part = $derived(Math.min(100, (j.total / 86400) * 100));
  const repere = $derived((minutes / 1440) * 100);
  const r = $derived(retraitesDu(jour));
  const faites = $derived(r?.parJour.get(jour) ?? 0);
  function retraite() { if (ajouterRetraiteFaite(jour)) dire(`Retraite de ${r!.minutes} min ajoutée`); }
</script>

<section class="carte" aria-label="Temps du jour">
  <p class="rubrique">Temps fait</p>
  <p class="grand"><b>{dureeDite(j.total)}</b> <span>sur 24 h</span></p>
  <div class="barre" role="img" aria-label="{dureeDite(j.total)} faites sur 24 h ; il est {heureDite(minutes)}">
    <span class="fait" style:width="{part}%"></span>
    <span class="ici" style:left="{repere}%"></span>
  </div>
  <p class="graduations" aria-hidden="true"><span>0 h</span><span>6 h</span><span>12 h</span><span>18 h</span><span>24 h</span></p>
  <div class="pied">
    <p><b>{j.gagnes}</b> <small>points gagnés sur {j.possibles}</small></p>
    <p><b>{dureeDite(j.prevu)}</b> <small>prévues</small></p>
  </div>
  {#if r}
    <button type="button" class="retraite" onclick={retraite}>+ Retraite de prière de {r.minutes} min déjà faite · {faites} / {r.nombre}</button>
  {/if}
</section>

<style>
  .carte { background: var(--carte-papier); border: 1px solid var(--trait); border-radius: 20px; padding: 16px 18px; margin-bottom: 16px; }
  p { margin: 0; }
  .grand { margin: 2px 0 12px; white-space: nowrap; }
  .grand b { font-family: var(--serif); font-weight: 500; font-size: 58px; line-height: 1.05; font-variant-numeric: tabular-nums; }
  .grand span { color: var(--gris); font-size: 17px; margin-left: 6px; }
  .barre { position: relative; height: 12px; border-radius: 6px; background: var(--trait); }
  .fait { position: absolute; inset: 0 auto 0 0; border-radius: 6px; background: var(--encre); }
  .ici { position: absolute; top: -5px; bottom: -5px; width: 3px; margin-left: -1.5px; border-radius: 2px; background: var(--rouge); }
  .graduations { display: flex; justify-content: space-between; margin-top: 8px; font-size: 11px; color: var(--gris); }
  .pied { display: flex; justify-content: space-between; gap: 10px; border-top: 1px solid var(--trait); margin-top: 12px; padding-top: 12px; }
  .pied b { font-family: var(--serif); font-weight: 500; font-size: 22px; }
  .pied small { color: var(--gris); font-size: 13px; }
  .retraite { width: 100%; min-height: 44px; margin-top: 12px; border-radius: 14px; border: 1px dashed var(--gris); background: none; color: var(--encre); font: 600 14px var(--sans); }
</style>
