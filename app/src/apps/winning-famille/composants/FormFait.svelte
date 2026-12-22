<script lang="ts">
  // Corriger ou effacer un geste déjà compté.
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { GESTES, type Genre, type Geste } from '../modele.ts';
  import { noterGeste, retirerGeste } from '../magasin.ts';

  let { geste, onfermer }: { geste: Geste | null; onfermer: () => void } = $props();
  let genre = $state<Genre>('appel'), jour = $state('');
  $effect(() => {
    if (!geste) return;
    untrack(() => { genre = geste.genre; jour = geste.jour; });
  });

  function garder(e: Event) {
    e.preventDefault();
    if (!geste || !jour) return;
    retirerGeste(geste.id);
    noterGeste(geste.proche, genre, jour);
    onfermer();
  }
</script>

<Volet ouvert={!!geste} {onfermer} label="Ce geste">
  <form class="form" onsubmit={garder}>
    <h2>Ce geste</h2>
    <div class="puces" role="group" aria-label="Genre de geste">
      {#each GESTES as g (g.id)}<button type="button" class="puce" aria-pressed={genre === g.id} onclick={() => (genre = g.id)}>{g.nom}</button>{/each}
    </div>
    <label>Quel jour<input class="champ" type="date" bind:value={jour} /></label>
    <button type="submit" class="valider" disabled={!jour}>Enregistrer</button>
    <button type="button" class="lien gris" onclick={() => { if (geste) retirerGeste(geste.id); onfermer(); }}>Effacer ce geste</button>
  </form>
</Volet>
