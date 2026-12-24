<script lang="ts">
  import { untrack } from 'svelte';
  import Feuille from '../portails/Feuille.svelte';
  import { enregistrerIdee, publierIdee, supprimerIdee } from '../portails/depot.ts';
  import type { Idee } from '../portails/publier.ts';

  let { idee, onfermer }: { idee: Idee | null; onfermer: () => void } = $props();
  const depart = untrack(() => idee);
  let texte = $state(depart?.texte ?? '');
  let prevu = $state(depart?.prevu ?? '');

  function enregistrer() {
    enregistrerIdee({ id: depart?.id, texte, prevu: prevu || null });
    onfermer();
  }
</script>

<Feuille titre={depart ? 'Corriger l’idée' : 'Nouvelle idée'} valide={!!texte.trim()} onvalider={enregistrer} {onfermer}
  quoi="cette idée" onsupprimer={depart ? () => { supprimerIdee(depart.id); onfermer(); } : undefined}>
  <label><span class="rubrique">Ton idée</span><textarea class="champ" rows="4" bind:value={texte}></textarea></label>
  <label><span class="rubrique">Jour prévu (facultatif)</span><input class="champ" type="date" bind:value={prevu} /></label>
  {#if depart?.publiee}
    <button type="button" class="puce" onclick={() => { publierIdee(depart.id, null); enregistrer(); }}>La remettre à publier</button>
  {/if}
</Feuille>
