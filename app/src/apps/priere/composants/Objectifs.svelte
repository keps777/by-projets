<script lang="ts">
  // Les objectifs de temps en cours : le fait, la cible, ce qui reste et le rythme par jour.
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { NOMS_PERIODES, type ObjectifSuivi } from '../objectifs-ll.svelte.ts';
  import { avancement } from '../objectifs.ts';
  import { duree } from '../logique.ts';
  import { jourCourt } from '../etat.svelte.ts';

  /** `ouvrir` : toucher une carte la modifie ; sinon elle mène à Projets. */
  let { liste, ouvrir }: { liste: ObjectifSuivi[]; ouvrir?: (id: string) => void } = $props();
  const jour = $derived(aujourdhui());

  function dire(o: ObjectifSuivi) {
    const a = avancement(o, o.parJour, jour);
    if (!o.cible) return { a, fait: duree(a.fait), suite: NOMS_PERIODES[o.periode] };
    const quand = o.periode === 'jour' ? 'aujourd’hui' : o.periode === 'semaine' ? 'cette semaine' : o.periode === 'mois' ? 'ce mois' : o.fin ? `avant le ${jourCourt(o.fin)}` : 'au total';
    const suite = a.fait >= o.cible ? `✓ Atteint ${o.periode === 'total' ? '' : quand}`.trim()
      : a.clos ? `Terminé : il manquait ${duree(a.reste)}`
        : `Reste ${duree(a.reste)} ${quand}${a.parJour && a.joursRestants > 1 ? ` · ${duree(a.parJour)} par jour` : ''}`;
    return { a, fait: `${duree(a.fait)} / ${duree(o.cible)}`, suite };
  }
</script>

{#snippet corps(o: ObjectifSuivi)}
  {@const d = dire(o)}
  <span class="tete"><span class="nom sf">{o.nom}</span><b>{d.fait}</b></span>
  {#if d.a.part !== null}<span class="barre" aria-hidden="true"><i style:width="{Math.round(d.a.part * 100)}%"></i></span>{/if}
  <span class="petit">{d.suite}</span>
{/snippet}

<div class="liste">
  {#each liste as o (o.id)}
    {#if ouvrir}<button type="button" class="carte" onclick={() => ouvrir(o.id)}>{@render corps(o)}</button>
    {:else}<a class="carte" href="/priere/projets">{@render corps(o)}</a>{/if}
  {/each}
</div>

<style>
  .liste { display: flex; flex-direction: column; gap: 8px; flex: none; }
  .tete { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
  .nom { min-width: 0; font-size: 19px; overflow-wrap: anywhere; }
  b { font-size: 14px; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .barre { display: block; height: 8px; margin: 9px 0 7px; border-radius: 4px; background: var(--trait); overflow: hidden; }
  .barre i { display: block; height: 100%; border-radius: 4px; background: var(--encre); }
</style>
