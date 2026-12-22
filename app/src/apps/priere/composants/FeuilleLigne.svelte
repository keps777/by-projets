<script lang="ts">
  // Corriger ou retirer un merci déjà écrit.
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { corrigerLigne, retirerLigne } from '../magasin.svelte.ts';
  import type { Ligne } from '../modele.ts';

  let { jour, ligne, fermer }: { jour: string; ligne: Ligne | null; fermer: () => void } = $props();
  let texte = $state('');
  $effect(() => { const l = ligne; if (l) untrack(() => { texte = l.texte; }); });

  function garder(e: Event) {
    e.preventDefault();
    if (!ligne || !texte.trim()) return;
    corrigerLigne(jour, ligne.cle, texte.trim());
    fermer();
  }
</script>

<Volet ouvert={!!ligne} onfermer={fermer} label="Corriger ce merci">
  <form onsubmit={garder}>
    <h2 class="serif-titre">Ce merci</h2>
    <input class="ligne-ecrite" aria-label="Le texte" enterkeyhint="done" bind:value={texte} />
    <button type="submit" class="noir" disabled={!texte.trim()}>Enregistrer</button>
    <button type="button" class="lien gris" onclick={() => { if (ligne) retirerLigne(ligne.cle, jour); fermer(); }}>Retirer du psaume</button>
  </form>
</Volet>

<style>
  form { display: flex; flex-direction: column; gap: 14px; }
  h2 { margin: 0; font-size: 28px; }
</style>
