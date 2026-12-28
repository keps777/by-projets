<script lang="ts">
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { ecrireProfil, genre, prenom, toutEffacer } from '../magasin.ts';
  import { GENRES } from '../liens.ts';
  import type { Genre } from '../modele.ts';

  let { ouvert, onfermer }: { ouvert: boolean; onfermer: () => void } = $props();
  let valeur = $state(''), lien = $state<Genre | undefined>(), sur = $state(false);
  $effect(() => { if (ouvert) untrack(() => { valeur = prenom(); lien = genre(); sur = false; }); });

  function garder(e: Event) {
    e.preventDefault();
    ecrireProfil({ prenom: valeur.trim(), genre: lien });
    onfermer();
  }
  function effacer() {
    if (!sur) { sur = true; return; }
    toutEffacer();
    onfermer();
    routeur.aller('/batir', true);
  }
</script>

<Volet {ouvert} {onfermer} label="Son prénom">
  <form class="form" onsubmit={garder}>
    <h2>Son prénom</h2>
    <label>Prénom (laisser vide pour « X »)<input class="champ" bind:value={valeur} maxlength="30" autocomplete="off" autocapitalize="words" /></label>
    <div class="puces" role="group" aria-label="Quel lien ?">
      <button type="button" class="puce" aria-pressed={!lien} onclick={() => (lien = undefined)}>Sans préciser</button>
      {#each GENRES as g (g.id)}<button type="button" class="puce" aria-pressed={lien === g.id} onclick={() => (lien = g.id)}>{g.nom}</button>{/each}
    </div>
    <button type="submit" class="valider">Enregistrer</button>
    <button type="button" class="lien" onclick={effacer}>{sur ? 'Toucher encore : tout ce qui la concerne sera effacé' : 'Retirer cette personne'}</button>
  </form>
</Volet>
