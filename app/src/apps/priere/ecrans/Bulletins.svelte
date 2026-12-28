<script lang="ts">
  // Mes bulletins de prière (spec §22).
  import Coque from '../../commun/Coque.svelte';
  import CartesBulletins from '../composants/CartesBulletins.svelte';
  import FeuilleBulletin from '../composants/FeuilleBulletin.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { bulletins } from '../magasin.svelte.ts';
  import { onglets } from '../onglets.ts';

  let feuille = $state<string | null>(null);
</script>

<Coque titre="Mes bulletins." surtitre="Sujet après sujet" action={{ label: 'Nouveau bulletin', onclick: () => (feuille = 'nouveau') }} onglets={onglets('bulletins')}>
  {#if bulletins().length}
    <CartesBulletins />
    <p class="discret centre regle">Chaque jour les coches repartent de zéro ; les jours passés sont gardés.</p>
  {:else}
    <div class="vide" aria-hidden="true">
      {#each [1, 2, 3, 4] as i (i)}<span><b class:fait={i === 1}>{i === 1 ? '✓' : i}</b><i style:width="{[78, 56, 68, 44][i - 1]}%"></i></span>{/each}
    </div>
    <p class="sf centre phrase">Aucun bulletin.</p>
    <p class="discret centre">Colle une liste de sujets : chacun devient une puce à toucher quand tu as prié.</p>
  {/if}
  <FeuilleBulletin id={feuille} fermer={() => (feuille = null)} fait={(id) => routeur.aller(`/priere/bulletin/${id}`)} />
</Coque>

<style>
  .vide { display: flex; flex-direction: column; gap: 16px; padding: 18px 8px 0; }
  .vide span { display: flex; align-items: center; gap: 14px; }
  .vide b { width: 34px; height: 34px; flex: none; border-radius: 17px; box-sizing: border-box; border: 1.5px solid var(--moyen); display: flex; align-items: center; justify-content: center; font-size: 13px; color: var(--gris); }
  .vide b.fait { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .vide i { display: block; height: 8px; border-radius: 4px; background: var(--trait); }
  .regle { margin-top: 18px; }
  .phrase { font-size: 24px; margin: 28px 0 4px; }
</style>
