<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import CarteGeste from '../composants/CarteGeste.svelte';
  import Orbite from '../composants/Orbite.svelte';
  import Verset from '../composants/Verset.svelte';
  import { libelleSemaine } from '../dates.ts';
  import { gestes, personnes } from '../depot.ts';
  import { aBenir, aPreparer } from '../logique.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const gens = $derived(personnes());
  const prevus = $derived(aPreparer(gestes(), auj));
  const action = $derived(gens.length
    ? { label: 'J’ai donné', onclick: () => routeur.aller('/donner/noter') }
    : { label: 'Ajouter une personne', onclick: () => routeur.aller('/donner/personne/nouvelle') });
</script>

<Coque titre="Qui bénir cette semaine ?" surtitre={libelleSemaine(auj)} onglets={onglets('auj')} {action}>
  {#if !gens.length}
    <p class="dn-vide">Commence par ceux qui te conduisent : un prénom et votre lien suffisent.<br />L’application ne paie rien, elle garde la mémoire de ce que tu sèmes.</p>
    <Verset lequel="enseigne" />
  {:else}
    <Orbite {gens} grands={aBenir(prevus.semaine)} semaine={prevus.semaine} />
    <div class="dn-pile">
      {#each prevus.semaine as g (g.id)}<CarteGeste {g} {auj} />{/each}
    </div>
    {#if !prevus.semaine.length}<p class="dn-vide">Rien de prévu cette semaine.</p>{/if}
    {#if prevus.plusTard.length}
      <h2 class="rubrique dn-section">Plus tard</h2>
      <div class="dn-pile">
        {#each prevus.plusTard as g (g.id)}<CarteGeste {g} {auj} />{/each}
      </div>
    {/if}
    <div class="dn-liens">
      <a class="lien" href="/donner/noter?prevu=1">Préparer un geste</a>
      <a class="lien" href="/donner/personnes">Tout le monde</a>
    </div>
  {/if}
</Coque>
