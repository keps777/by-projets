<script lang="ts">
  // Poser l'icône « X et Moi » : l'iPhone ne le fait que depuis Safari, sur la page de la personne (spec §36).
  import Volet from '../../../ui/Volet.svelte';
  import { base, prenom } from '../magasin.ts';

  let { ouvert, onfermer }: { ouvert: boolean; onfermer: () => void } = $props();
  const installee = matchMedia('(display-mode: standalone)').matches;
  let copie = $state(false);
  // La page servie pour /batir porte le manifeste de Bâtir : on recharge celle de la personne, qui n'en a pas.
  $effect(() => {
    if (ouvert && !installee && !new URLSearchParams(location.search).has('accueil')) location.assign(`${base()}?accueil`);
  });
  async function copier() {
    await navigator.clipboard.writeText(location.origin + base());
    copie = true;
  }
</script>

<Volet {ouvert} {onfermer} label="Sur l’écran d’accueil">
  <div class="form">
    <h2>« {prenom() || 'X'} et Moi »</h2>
    {#if installee}
      <p>Copie le lien, ouvre <strong>Safari</strong> et colle-le.</p>
      <button type="button" class="valider" onclick={copier}>{copie ? 'Lien copié' : 'Copier le lien'}</button>
      <p class="discret">Puis touche Partager, « Sur l’écran d’accueil », Ajouter.</p>
    {:else}
      <p>Touche <strong>Partager</strong>, puis <strong>« Sur l’écran d’accueil »</strong>, puis Ajouter.</p>
      <button type="button" class="valider" onclick={onfermer}>Compris</button>
    {/if}
  </div>
</Volet>
