<script lang="ts">
  // « Tenir. » : ce que j'ai promis ou que je porte devant Dieu.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import CarteEngagement from '../composants/CarteEngagement.svelte';
  import Voir from '../composants/Voir.svelte';
  import { vue } from '../etat.svelte.ts';
  import { BASE, onglets } from '../onglets.ts';

  let voir = $state(false);
</script>

<Coque relief titre="Tenir." surtitre="Mes engagements" action={{ label: 'Nouvel engagement', onclick: () => routeur.aller(`${BASE}/engagement/nouveau`) }} onglets={onglets('engagements')}>
  {#if !vue.engagements.length}
    <p class="ecriture">« Que chacun donne comme il l’a résolu en son cœur. » <span class="discret">2 Corinthiens 9:7</span></p>
    <p class="discret">Note ici une promesse, un projet d’offrande ou une intention, avec ta prière.</p>
  {:else}
    <Voir bind:voir />
    {#each vue.tries.enCours as e (e.id)}<CarteEngagement {e} {voir} />{/each}
    {#if vue.tries.tenus.length}
      <h2 class="bloc-titre">Tenus</h2>
      {#each vue.tries.tenus as e (e.id)}<CarteEngagement {e} {voir} />{/each}
    {/if}
  {/if}
</Coque>
