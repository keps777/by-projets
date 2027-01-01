<script lang="ts">
  // La journée d'un coup d'œil : le temps d'aujourd'hui en très grand, l'objectif du jour s'il existe, les heures, la semaine.
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { parJourVif, seances } from '../magasin.svelte.ts';
  import { objectifs } from '../objectifs-ll.svelte.ts';
  import { coupDOeil } from '../objectifs.ts';
  import { butDuJour } from '../mois.ts';
  import { duree } from '../logique.ts';
  import { heure } from '../etat.svelte.ts';

  const jour = $derived(aujourdhui());
  const t = $derived(coupDOeil(parJourVif(), jour));
  const but = $derived(butDuJour(objectifs(), jour));
  const fait = $derived(but?.parJour.get(jour) ?? 0);
  const atteint = $derived(!!but && fait >= but.cible);
  const debuts = $derived(seances().filter((s) => s.jour === jour && s.secondes > 0 && s.debut !== null).map((s) => s.debut!).sort((a, b) => a - b));
  const quand = $derived(!t.jour ? 'Pas encore prié' : debuts.length > 4 ? `${debuts.length} temps` : debuts.length ? `À ${debuts.map(heure).join(', ')}` : '');
  const reste = $derived(!but ? 'Pas d’objectif du jour' : atteint ? '✓ Objectif atteint' : `Reste ${duree(but.cible - fait)}`);
</script>

<a class="carte temps" href="/priere/journee/{jour}" aria-label="Mon temps : aujourd’hui {duree(t.jour)}{but ? ` sur ${duree(but.cible)}` : ''}, cette semaine {duree(t.semaine)}. {reste}. Voir la journée">
  <span class="rubrique">Aujourd’hui</span>
  <span class="grand"><b class="sf">{duree(t.jour)}</b>{#if but}<span class="cible">sur {duree(but.cible)}</span>{/if}</span>
  {#if but}<span class="barre" aria-hidden="true"><i style:width="{Math.min(100, (100 * fait) / but.cible)}%"></i></span>{/if}
  <span class="reste" class:gris={!but}>{reste}</span>
  <span class="pied"><span>{quand}</span><span>Semaine {duree(t.semaine)}</span></span>
</a>

<style>
  .temps { display: flex !important; flex-direction: column; padding-top: 14px; }
  .rubrique { display: block; margin-bottom: 6px; }
  .grand { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 12px; }
  b { font-weight: 500; font-size: 72px; line-height: 1.05; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .cible { font-size: 18px; color: var(--gris); white-space: nowrap; }
  .barre { display: block; height: 10px; margin-top: 8px; border-radius: 5px; background: var(--trait); overflow: hidden; }
  .barre i { display: block; height: 100%; border-radius: 5px; background: var(--encre); }
  .reste { margin-top: 8px; font-size: 17px; font-weight: 600; }
  .reste.gris { font-weight: 400; font-size: 14px; color: var(--gris); }
  .pied { display: flex; justify-content: space-between; gap: 12px; margin-top: 10px; border-top: 1px solid var(--trait); padding-top: 10px; font-size: 14px; color: var(--gris); font-variant-numeric: tabular-nums; }
  .pied span:last-child { margin-left: auto; white-space: nowrap; }
</style>
