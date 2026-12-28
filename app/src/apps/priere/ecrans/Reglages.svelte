<script lang="ts">
  // Ma prière : la durée de chaque moment, le son, l'écran noir.
  import { untrack } from 'svelte';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { choixThemes, ecrireReglages, reglages } from '../magasin.svelte.ts';
  import { MOMENTS, NOMS_MOMENTS, type Moment, type Reglages } from '../modele.ts';

  let r = $state<Reglages>(untrack(reglages));
  const moments = $derived(MOMENTS.filter((m) => !choixThemes().retires.includes(m)));
  const total = $derived(Math.round(moments.reduce((t, m) => t + r.durees[m], 0) / 60));
  const changer = (m: Moment, d: number) => (r.durees[m] = Math.min(3600, Math.max(0, r.durees[m] + d * 60)));
  function garder() {
    ecrireReglages($state.snapshot(r));
    dire('Réglages enregistrés.');
    routeur.retour('/priere');
  }
</script>

<Coque titre="Ma prière." surtitre="Réglages" retour="/priere" action={{ label: 'Enregistrer', onclick: garder, desactive: total === 0 }}>
  <p class="total"><span class="sf">Chaque moment</span><b>{total} min</b></p>
  <ul>
    {#each moments as m (m)}
      <li>
        <span class="sf">{NOMS_MOMENTS[m]}</span>
        <button type="button" class="rond" aria-label="Moins : {NOMS_MOMENTS[m]}" onclick={() => changer(m, -1)}>−</button>
        <b aria-label="{NOMS_MOMENTS[m]} : {r.durees[m] / 60} minutes">{Math.round(r.durees[m] / 60)} min</b>
        <button type="button" class="rond" aria-label="Plus : {NOMS_MOMENTS[m]}" onclick={() => changer(m, 1)}>+</button>
      </li>
    {/each}
  </ul>
  <p class="petit">À 0 min, le moment est sauté.</p>
  <div class="bascules pousse">
    {#each [['son', 'Son doux à chaque passage'], ['noir', 'Écran noir pendant l’attente']] as const as [cle, nom] (cle)}
      <button type="button" class="carte rangee" role="switch" aria-checked={r[cle]} onclick={() => (r[cle] = !r[cle])}>
        <span>{nom}</span><i aria-hidden="true"></i>
      </button>
    {/each}
  </div>
</Coque>

<style>
  .total { display: flex; justify-content: space-between; align-items: baseline; margin: 0 0 6px; }
  .total .sf { font-size: 24px; }
  ul { list-style: none; margin: 0; padding: 0; }
  li { display: flex; align-items: center; gap: 8px; min-height: 56px; border-top: 1px solid var(--trait); }
  li span { flex: 1; font-size: 20px; }
  li b { width: 62px; text-align: center; font-size: 14px; }
  li .rond { width: 40px; height: 40px; border-radius: 20px; }
  .bascules { display: flex; flex-direction: column; gap: 8px; padding-top: 16px; }
  .rangee span { flex: 1; font-size: 15px; }
  i { position: relative; width: 52px; height: 30px; flex: none; border-radius: 15px; background: var(--moyen); }
  i::after { content: ''; position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 12px; background: var(--papier); }
  [aria-checked='true'] i { background: var(--encre); }
  [aria-checked='true'] i::after { left: 25px; }
</style>
