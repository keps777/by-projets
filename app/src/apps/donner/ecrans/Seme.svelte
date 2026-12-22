<script lang="ts">
  import { ajouterJours } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Graine from '../composants/Graine.svelte';
  import Verset from '../composants/Verset.svelte';
  import { ecrireGeste, geste, personne, supprimerGeste } from '../depot.ts';
  import { typeDe } from '../modele.ts';

  let { id }: { id: string } = $props();
  const g = $derived(geste(id));
  const qui = $derived(personne(g?.pour ?? null));
  // Le suivi est un geste prévu, rattaché à celui-ci par son identifiant.
  const suivi = $derived(geste(`${id}-nouvelles`));

  function nouvelles(jours: number) {
    if (!g?.pour) return;
    if (!jours) { supprimerGeste(`${id}-nouvelles`); return; }
    ecrireGeste({ id: `${id}-nouvelles`, pour: g.pour, quoi: 'mot', jour: ajouterJours(aujourdhui(), jours), fait: false, cents: null, precision: 'Prendre des nouvelles', note: null });
  }
  const choisi = $derived(suivi ? (suivi.jour >= ajouterJours(aujourdhui(), 7) ? 7 : 3) : 0);
</script>

<div class="dn-sans-titre">
  <Coque titre="C’est semé" retour="/donner" action={{ label: 'Voir mon jardin', onclick: () => routeur.aller('/donner/parcours', true) }}>
    <Graine />
    <div class="milieu">
      <h1 class="dn-grand">C’est semé.</h1>
      {#if g}<p class="discret">{typeDe(g.quoi).phrase}{qui ? ` pour ${qui.prenom}` : ''}</p>{/if}
    </div>
    {#if qui}
      <h2 class="rubrique dn-section">Prendre de ses nouvelles</h2>
      <div class="dn-choix">
        <button type="button" aria-pressed={choisi === 3} onclick={() => nouvelles(3)}>Dans 3 jours</button>
        <button type="button" aria-pressed={choisi === 7} onclick={() => nouvelles(7)}>Dans 1 semaine</button>
        <button type="button" aria-pressed={choisi === 0} onclick={() => nouvelles(0)}>Non</button>
      </div>
    {/if}
    <Verset lequel="joie" />
  </Coque>
</div>

<style>
  .milieu { text-align: center; margin-top: 12px; }
  .milieu p { font-size: 16px; }
</style>
