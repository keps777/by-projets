<script lang="ts">
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { ecrirePrenom, prenom, toutEffacer } from '../magasin.ts';

  let { ouvert, onfermer }: { ouvert: boolean; onfermer: () => void } = $props();
  let valeur = $state(''), sur = $state(false);
  $effect(() => { if (ouvert) untrack(() => { valeur = prenom(); sur = false; }); });

  function garder(e: Event) {
    e.preventDefault();
    ecrirePrenom(valeur);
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
    <button type="submit" class="valider">Enregistrer</button>
    <button type="button" class="lien" onclick={effacer}>{sur ? 'Toucher encore : tout ce qui la concerne sera effacé' : 'Retirer cette personne'}</button>
  </form>
</Volet>
