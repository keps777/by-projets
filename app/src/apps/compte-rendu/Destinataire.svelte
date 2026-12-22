<script lang="ts">
  // « Pour qui » : les préréglages des Rapports, et au besoin point par point.
  import { presetActif } from './logique.ts';
  import { etat } from './etat.svelte.ts';

  const actif = $derived(presetActif(etat.presets, etat.selection, etat.ids));
  let detail = $state(false);
  const basculer = (id: string) => etat.choisir(etat.selection.includes(id) ? etat.selection.filter((x) => x !== id) : [...etat.selection, id]);
</script>

<section aria-label="Pour qui">
  <h2 class="rubrique">Pour qui</h2>
  {#if etat.presets.length}
    <div class="puces">
      {#each etat.presets as p (p.id)}
        <button type="button" class="puce" aria-pressed={actif?.id === p.id} onclick={() => etat.choisir(p.points)}>{p.nom}</button>
      {/each}
    </div>
  {/if}
  <button type="button" class="lien gris" aria-expanded={detail} onclick={() => (detail = !detail)}>
    {detail ? 'Fermer' : 'Ajuster les points'} · {etat.selection.length} sur {etat.ids.length}
  </button>
  {#if detail}
    <div class="puces" role="group" aria-label="Points à envoyer">
      {#each etat.prepares as p (p.point.id)}
        <button type="button" class="puce" aria-pressed={etat.selection.includes(p.point.id)} onclick={() => basculer(p.point.id)}>{p.point.code}</button>
      {/each}
    </div>
  {/if}
</section>

<style>
  section { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
  h2.rubrique { font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; margin-bottom: 4px; }
  .puces { display: flex; flex-wrap: wrap; gap: 6px; }
  .puce { min-height: 44px; padding: 0 11px; border-radius: 22px; font-size: 13px; }
  .lien { min-height: 44px; font-size: 14px; }
</style>
