<script lang="ts">
  // Réglages (spec §50) : le lever, le temps de sommeil, les gestes du soir.
  import Coque from '../../commun/Coque.svelte';
  import { reglages, regler } from '../depot.svelte.ts';
  import { DUREE_MAX, DUREE_MIN, RECOMMANDEE, coucherVise, duree, heure, lireHeure } from '../logique.ts';
  import { cible } from '../rapport.ts';
  import { onglets } from '../onglets.ts';

  const r = $derived(reglages());
  const but = $derived(cible());
  let geste = $state('');

  const changer = (pas: number) => regler({ duree: Math.min(DUREE_MAX, Math.max(DUREE_MIN, r.duree + pas)) });
  function ajouter(e: SubmitEvent) {
    e.preventDefault();
    const g = geste.trim();
    if (g && !r.routine.includes(g)) regler({ routine: [...r.routine, g] });
    geste = '';
  }
</script>

<Coque titre="Réglages" surtitre="Au lit à {heure(coucherVise(r))}" relief onglets={onglets('reglages')}>
  <label>Heure du lever<input class="champ" type="time" value={heure(r.lever)} onchange={(e) => e.currentTarget.value && regler({ lever: lireHeure(e.currentTarget.value) })} /></label>

  <p class="titre">Temps de sommeil</p>
  <div class="epaisse pas">
    <button type="button" class="puce" aria-label="Un quart d’heure de moins" disabled={r.duree <= DUREE_MIN} onclick={() => changer(-15)}>−</button>
    <strong role="status">{duree(r.duree)}</strong>
    <button type="button" class="puce" aria-label="Un quart d’heure de plus" disabled={r.duree >= DUREE_MAX} onclick={() => changer(15)}>+</button>
  </div>
  {#if r.duree < RECOMMANDEE}<p class="discret sous">Sous les 7 h, le minimum recommandé pour un adulte.</p>{/if}

  <p class="titre">Avant de dormir</p>
  <ul>
    {#each r.routine as g (g)}
      <li><span>{g}</span><button type="button" class="lien gris" aria-label="Retirer « {g} »" onclick={() => regler({ routine: r.routine.filter((x) => x !== g) })}>Retirer</button></li>
    {/each}
  </ul>
  <form onsubmit={ajouter}>
    <input class="champ" aria-label="Un geste du soir" placeholder="Un geste du soir" bind:value={geste} />
    <button type="submit" class="puce" disabled={!geste.trim()}>Ajouter</button>
  </form>

  {#if but}<p class="discret">Tes nuits comptent dans « {but.nom} » de Luther Life.</p>{/if}
</Coque>

<style>
  label, .titre { display: block; margin: 0 0 8px; font-size: 13px; color: var(--gris); }
  label { margin-bottom: 20px; }
  label input { display: block; margin-top: 6px; min-height: 50px; }
  .pas { display: flex; align-items: center; justify-content: space-between; }
  .pas strong { font: 500 34px var(--serif); }
  .pas button { min-width: 52px; min-height: 44px; font-size: 22px; }
  .sous { margin: -4px 0 16px; }
  ul { list-style: none; margin: 0 0 10px; padding: 0; }
  li { display: flex; align-items: center; justify-content: space-between; gap: 12px; border-bottom: 1px solid var(--trait); }
  form { display: flex; gap: 8px; margin-bottom: 20px; }
  form input { flex: 1; min-width: 0; }
  form button { min-height: 48px; }
</style>
