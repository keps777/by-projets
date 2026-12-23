<script lang="ts">
  // Les dépenses répétées : un geste les note, avec « Annuler ».
  import { ecrireDepense, nouveau, supprimerDepense } from '../depot.ts';
  import { annulation, vue } from '../etat.svelte.ts';
  import { dollars } from '../logique/argent.ts';
  import { raccourcis, type Raccourci } from '../logique/budget.ts';

  const liste = $derived(raccourcis(vue.tout.depenses));
  const nom = (f: Raccourci) => f.libelle || vue.tout.enveloppes.find((e) => e.id === f.env)?.nom || 'Dépense';

  function noter(f: Raccourci) {
    const id = nouveau();
    ecrireDepense({ id, jour: vue.jour, cents: f.cents, env: f.env, libelle: f.libelle, ts: Date.now() });
    annulation.proposer(`Noté : ${nom(f)} ${dollars(f.cents)}`, () => supprimerDepense(id));
  }
</script>

{#if liste.length}
  <div class="choix" role="group" aria-label="Noter en un geste">
    {#each liste as f (f.libelle + f.cents + f.env)}
      <button type="button" class="puce" onclick={() => noter(f)}>+ {nom(f)} {dollars(f.cents)}</button>
    {/each}
  </div>
{/if}
