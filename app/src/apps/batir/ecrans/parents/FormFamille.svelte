<script lang="ts">
  // Qui je suis : mon père, ma mère ou les deux, leurs prénoms et numéros (tout est facultatif).
  import { untrack } from 'svelte';
  import Volet from '../../../../ui/Volet.svelte';
  import { routeur } from '../../../../routeur.svelte.ts';
  import { toutEffacer } from '../../magasin.ts';
  import { QUI, type Famille } from '../../parents.ts';
  import { ecrireParent, familleDesParents } from '../../parents-depot.ts';

  let { ouvert, onfermer }: { ouvert: boolean; onfermer: () => void } = $props();
  let f = $state<Famille>(familleDesParents()), sur = $state(false);
  $effect(() => { if (ouvert) untrack(() => { f = familleDesParents(); sur = false; }); });

  function garder(e: Event) {
    e.preventDefault();
    for (const q of QUI) ecrireParent(q, { suivi: f[q].suivi, nom: f[q].nom.trim(), tel: f[q].tel?.trim() || undefined });
    onfermer();
  }
  function effacer() {
    if (!sur) { sur = true; return; }
    toutEffacer();
    onfermer();
    routeur.aller('/batir', true);
  }
</script>

<Volet {ouvert} {onfermer} label="Mon père, ma mère">
  <form class="form" onsubmit={garder}>
    <h2>Mon père, ma mère</h2>
    <p>Coche celui ou celle que tu veux suivre ; l’un des deux suffit.</p>
    {#each QUI as q (q)}
      {@const qui = q === 'pere' ? 'mon père' : 'ma mère'}
      <label class="case"><input type="checkbox" bind:checked={f[q].suivi} />Suivre {qui}</label>
      {#if f[q].suivi}
        <label>Prénom de {qui} (facultatif)<input class="champ" bind:value={f[q].nom} maxlength="30" autocomplete="off" autocapitalize="words" /></label>
        <label>Téléphone de {qui} (facultatif)<input class="champ" type="tel" bind:value={f[q].tel} maxlength="30" autocomplete="off" /></label>
      {/if}
    {/each}
    <button type="submit" class="valider">Enregistrer</button>
    <button type="button" class="lien" onclick={effacer}>{sur ? 'Toucher encore : tout ce que j’ai noté ici sera effacé' : 'Tout effacer'}</button>
  </form>
</Volet>
