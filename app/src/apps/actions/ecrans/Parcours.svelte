<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Verset from '../composants/Verset.svelte';
  import VoletTemoignage from '../composants/VoletTemoignage.svelte';
  import { parcours } from '../logique.ts';
  import { VERSETS } from '../modele.ts';
  import { actions } from '../depot.ts';
  import { onglets } from '../onglets.ts';

  const cetteAnnee = $derived(aujourdhui().slice(0, 4));
  const annee = $derived(/^\d{4}$/.test(routeur.params.get('annee') ?? '') ? routeur.params.get('annee')! : cetteAnnee);
  const p = $derived(parcours(actions(), annee));
  const moisIci = $derived(annee === cetteAnnee ? Number(aujourdhui().slice(5, 7)) - 1 : -1);
  const haut = $derived(Math.max(10, ...p.mois));
  const MOIS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const NOMS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  let merci = $state(false);
</script>

<Coque titre="{p.total} action{p.total > 1 ? 's' : ''}" surtitre={annee} action={{ label: 'Rendre grâce', onclick: () => (merci = true) }} onglets={onglets('parcours')}>
  <div class="pile">
    <div class="graphe" style="--haut: {haut}" role="img" aria-label="{p.total} actions en {annee} : {p.mois.map((n, i) => `${NOMS[i]} ${n}`).join(', ')}">
      {#each p.mois as n, i (i)}
        <div class="colonne" class:recent={i <= moisIci && i >= moisIci - 2}>
          {#each Array(n) as _, k (k)}<span class="carre" class:dernier={i === moisIci && k === 0}></span>{/each}
          {#if !n}<span class="carre zero"></span>{/if}
          <small>{MOIS[i]}</small>
        </div>
      {/each}
    </div>
    <div class="rangee">
      <button type="button" class="rond" aria-label="Année précédente" onclick={() => routeur.definir('annee', String(Number(annee) - 1))}>‹</button>
      <span class="grandit centre">{annee}</span>
      <button type="button" class="rond" aria-label="Année suivante" disabled={annee >= cetteAnnee} onclick={() => routeur.definir('annee', String(Number(annee) + 1))}>›</button>
    </div>
    <dl class="carte-bloc totaux">
      <div><dt>conversations</dt><dd>{p.nombres.conversations}</dd></div>
      <div><dt>décisions</dt><dd>{p.nombres.decisions}</dd></div>
      <div><dt>contacts</dt><dd>{p.nombres.contacts}</dd></div>
    </dl>
    <div class="carte-bloc"><Verset verset={VERSETS.moisson} /></div>
  </div>
</Coque>
<VoletTemoignage ouvert={merci} titre="Rendre grâce" onfermer={() => (merci = false)} />

<style>
  .graphe { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 6px; align-items: end; min-height: 250px; }
  .colonne { display: flex; flex-direction: column; justify-content: flex-end; gap: 4px; min-width: 0; }
  .carre { display: block; height: min(27px, calc(300px / var(--haut))); border-radius: 6px; background: var(--gris); }
  .recent .carre { background: var(--encre); }
  .recent .carre.dernier, .carre.dernier { background: var(--rouge); }
  .colonne .carre.zero { background: var(--cadre); height: 6px; }
  small { text-align: center; font-size: 12px; font-weight: 600; color: var(--gris); margin-top: 4px; }
  .centre { text-align: center; font-weight: 600; font-size: 14px; }
  .rond:disabled { opacity: 0.3; }
  .totaux { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 0; }
  .totaux div { display: flex; flex-direction: column-reverse; align-items: center; }
  dt { font-size: 12px; color: var(--gris); }
  dd { margin: 0; font-family: var(--serif); font-size: 36px; }
</style>
