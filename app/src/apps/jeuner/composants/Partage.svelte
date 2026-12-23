<script lang="ts">
  // Partager son intention : un texte relu et corrigé, envoyé par la feuille de partage du téléphone.
  import { dire } from '../../../ui/toast.svelte.ts';
  import { textePartage } from '../textes.ts';
  import type { Projet } from '../modele.ts';

  let { projet, jour, fermer }: { projet: Projet; jour: string; fermer: () => void } = $props();

  let texte = $state((() => textePartage(projet, jour))());
  let racine = $state<HTMLElement>();
  $effect(() => { racine?.scrollIntoView({ block: 'nearest' }); });

  async function envoyer() {
    if (navigator.share) {
      try { await navigator.share({ text: texte }); fermer(); } catch { /* partage annulé */ }
      return;
    }
    try { await navigator.clipboard.writeText(texte); dire('Texte copié'); fermer(); }
    catch { dire('Copie impossible : sélectionne le texte'); }
  }
</script>

<section class="carte" aria-label="Partager mon intention" bind:this={racine}>
  <span class="titre-carte">Demander qu’on prie avec toi</span>
  <span class="sous">Relis et change ce que tu veux. C’est toi qui choisis à qui l’envoyer.</span>
  <textarea class="champ" aria-label="Texte à partager" rows="8" bind:value={texte}></textarea>
  <span class="boutons">
    <button type="button" class="puce" aria-pressed="true" disabled={!texte.trim()} onclick={envoyer}>Envoyer</button>
    <button type="button" class="puce" onclick={fermer}>Fermer</button>
  </span>
</section>

<style>
  textarea { margin-top: 10px; }
</style>
