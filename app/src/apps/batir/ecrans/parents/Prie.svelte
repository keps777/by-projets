<script lang="ts">
  // La carte d'encre de la prière du jour, pour l'un ou pour l'autre.
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import Feuillet from '../../composants/Feuillet.svelte';
  import type { Saisir } from '../../composants/feuillet.ts';
  import { annulerPriere, priee, prier, sujets } from '../../depot.ts';
  import { pourQui, priereDuJour, type Famille } from '../../parents.ts';
  import { PRIERE_PARENTS } from '../../propositions.ts';
  import { saisirSujet } from './saisies.ts';

  let { famille }: { famille: Famille } = $props();
  const auj = $derived(aujourdhui());
  const faite = $derived(priee(auj));
  let saut = $state(0), saisie = $state<Saisir | null>(null);
  const sujet = $derived(priereDuJour(auj, saut, sujets.tous(), famille, PRIERE_PARENTS));
</script>

<section class="epaisse inverse" aria-label="La prière du jour">
  <p class="rubrique">{faite ? 'Tu as prié aujourd’hui' : `Aujourd’hui, prie pour ${pourQui(famille, sujet.qui)}`}</p>
  <p class="bt-grand">{faite ? faite.texte : sujet.texte}</p>
  <div class="bt-actes">
    {#if faite}<button type="button" class="bt-sous" onclick={annulerPriere}>Annuler</button>
    {:else}
      <button type="button" class="bt-pil" onclick={() => prier(sujet.texte)}>J’ai prié</button>
      <button type="button" class="bt-sous" onclick={() => saut++}>Un autre sujet</button>
    {/if}
    <button type="button" class="bt-sous" onclick={() => (saisie = saisirSujet(famille))}>+ Mon sujet</button>
  </div>
</section>

<Feuillet {saisie} onfermer={() => (saisie = null)} />

<style>
  section { margin-top: 20px; }
</style>
