<script lang="ts">
  // Mon temps d'un coup d'œil : aujourd'hui, la semaine, le mois, sept jours (et le trait de l'objectif du jour).
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { parJourVif } from '../magasin.svelte.ts';
  import { objectifs } from '../objectifs-ll.svelte.ts';
  import { coupDOeil } from '../objectifs.ts';
  import { jourSemaine } from '@core/dates.ts';
  import { duree } from '../logique.ts';

  const jour = $derived(aujourdhui());
  const t = $derived(coupDOeil(parJourVif(), jour));
  const but = $derived(objectifs().find((o) => o.periode === 'jour' && o.cible)?.cible ?? null);
  const haut = $derived(Math.max(but ?? 0, ...t.sept.map((j) => j.secondes), 1800));
  const LETTRES = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
</script>

<a class="carte temps" href="/priere/parcours" aria-label="Mon temps : aujourd’hui {duree(t.jour)}{but ? ` sur ${duree(but)}` : ''}, cette semaine {duree(t.semaine)}, ce mois {duree(t.mois)}. Ouvrir le parcours">
  <span class="tete">
    <span class="auj"><span class="rubrique">Aujourd’hui</span><b class="sf">{duree(t.jour)}</b>{#if but}<small>{t.jour >= but ? '✓ objectif atteint' : `sur ${duree(but)}`}</small>{/if}</span>
    <span class="autres"><span><small>Semaine</small><b>{duree(t.semaine)}</b></span><span><small>Mois</small><b>{duree(t.mois)}</b></span></span>
  </span>
  <span class="barres" aria-hidden="true">
    {#if but}<span class="but" style:bottom="{18 + (48 * but) / haut}px"></span>{/if}
    {#each t.sept as j (j.jour)}
      <span class="col" class:ici={j.jour === jour}><i class:vide={!j.secondes} style:height="{j.secondes ? Math.max(5, (48 * j.secondes) / haut) : 3}px"></i><small>{LETTRES[jourSemaine(j.jour)]}</small></span>
    {/each}
  </span>
  <span class="petit pied"><span>Noté au compte-rendu · point PA</span><span aria-hidden="true">›</span></span>
</a>

<style>
  .temps { display: flex !important; flex-direction: column; gap: 10px; padding-top: 12px; }
  .tete { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
  .auj, .autres, .autres span { display: flex; flex-direction: column; }
  .rubrique { display: block; }
  .auj b { font-weight: 500; font-size: 46px; line-height: 1.05; font-variant-numeric: tabular-nums; white-space: nowrap; }
  small { font-size: 12px; color: var(--gris); }
  .autres { gap: 6px; text-align: right; }
  .autres b { font-size: 17px; font-variant-numeric: tabular-nums; }
  .barres { position: relative; display: flex; gap: 8px; align-items: flex-end; height: 70px; }
  .col { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; }
  .col i { display: block; width: 100%; border-radius: 4px; background: var(--encre); }
  .col i.vide { background: var(--trait); }
  .col small { line-height: 14px; }
  .ici small { color: var(--rouge); font-weight: 700; }
  .but { position: absolute; left: 0; right: 0; border-top: 1.5px dashed var(--gris); z-index: 1; }
  .pied { display: flex; justify-content: space-between; border-top: 1px solid var(--trait); padding-top: 8px; }
</style>
