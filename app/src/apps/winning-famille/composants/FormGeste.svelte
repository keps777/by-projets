<script lang="ts">
  // Prévoir le prochain geste envers un proche : quoi, quel genre, quel jour.
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { GESTES, type Genre, type Prochain } from '../modele.ts';
  import { ecrireProche, proche } from '../magasin.ts';

  let { ouvert, id, propose, onfermer }: { ouvert: boolean; id: string; propose?: Prochain; onfermer: () => void } = $props();
  let genre = $state<Genre>('appel'), texte = $state(''), jour = $state('');
  let deja = $state(false);

  $effect(() => {
    if (!ouvert) return;
    untrack(() => {
      const actuel = proche(id)?.prochain;
      const p = propose && actuel?.texte !== propose.texte ? propose : actuel;
      genre = p?.genre ?? 'appel'; texte = p?.texte ?? ''; jour = p?.jour ?? ''; deja = !!actuel;
    });
  });

  function garder(prochain: Prochain | undefined) {
    const p = proche(id);
    if (p) ecrireProche({ ...p, prochain });
    onfermer();
  }
</script>

<Volet {ouvert} {onfermer} label="Le prochain geste">
  <form class="form" onsubmit={(e) => { e.preventDefault(); garder({ genre, texte: texte.trim(), jour: jour || undefined }); }}>
    <h2>Le prochain geste</h2>
    <div class="puces" role="group" aria-label="Genre de geste">
      {#each GESTES as g (g.id)}<button type="button" class="puce" aria-pressed={genre === g.id} onclick={() => (genre = g.id)}>{g.nom}</button>{/each}
    </div>
    <label>En quelques mots (facultatif)<input class="champ" bind:value={texte} autocomplete="off" /></label>
    <label>Quel jour (facultatif)<input class="champ" type="date" bind:value={jour} /></label>
    <button type="submit" class="valider">Prévoir</button>
    {#if deja}<button type="button" class="lien gris" onclick={() => garder(undefined)}>Retirer le geste prévu</button>{/if}
  </form>
</Volet>
