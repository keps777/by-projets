<script lang="ts">
  // La carte d'encre « Aujourd'hui, prie pour lui / elle ».
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { ajouterSujet, annulerPriere, priee, prier, sujets } from '../depot.ts';
  import { sujetDuJour } from '../liens.ts';
  import { PRIERE } from '../propositions.ts';
  import Feuillet from './Feuillet.svelte';
  import type { Saisir } from './feuillet.ts';

  let { genre }: { genre: 'dirigeant' | 'compagne' } = $props();
  const pour = $derived(genre === 'compagne' ? 'elle' : 'lui');
  const auj = $derived(aujourdhui());
  const miens = $derived(sujets.tous().filter((s) => s.pour === 'eux'));
  const faite = $derived(priee(auj));
  let saut = $state(0);
  const sujet = $derived(sujetDuJour(auj, saut, miens, PRIERE[genre]));
  let saisie = $state<Saisir | null>(null);

  function nouveau() {
    saisie = {
      titre: 'Mon sujet de prière', bouton: 'Ajouter', champs: [{ cle: 'texte', label: `Ce que je demande pour ${pour}` }],
      garder: (v) => { ajouterSujet(v.texte, 'eux'); saut = 0; dire('Sujet ajouté'); },
      autres: miens.map((s) => ({ nom: `Retirer « ${s.texte} »`, faire: () => sujets.retirer(s.id) }))
    };
  }
</script>

<section class="epaisse inverse" aria-label={`Prier pour ${pour}`}>
  <p class="rubrique">{faite ? `Tu as prié pour ${pour} aujourd’hui` : `Aujourd’hui, prie pour ${pour}`}</p>
  <p class="bt-grand">{faite ? faite.texte : sujet}</p>
  <div class="bt-actes">
    {#if faite}<button type="button" class="bt-sous" onclick={annulerPriere}>Annuler</button>
    {:else}
      <button type="button" class="bt-pil" onclick={() => prier(sujet)}>J’ai prié</button>
      <button type="button" class="bt-sous" onclick={() => saut++}>Un autre sujet</button>
    {/if}
    <button type="button" class="bt-sous" onclick={nouveau}>Mes sujets</button>
  </div>
</section>

<Feuillet {saisie} onfermer={() => (saisie = null)} />
