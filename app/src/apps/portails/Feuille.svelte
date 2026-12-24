<script lang="ts">
  // Feuille du bas pour créer ou corriger quelque chose : titre, champs, « Enregistrer », « Supprimer ».
  import type { Snippet } from 'svelte';
  import Volet from '../../ui/Volet.svelte';
  import Supprimer from './Supprimer.svelte';

  let { titre, valide, onvalider, onfermer, onsupprimer, quoi = '', children }: {
    titre: string; valide: boolean; onvalider: () => void; onfermer: () => void; onsupprimer?: () => void; quoi?: string; children: Snippet;
  } = $props();
</script>

<Volet ouvert {onfermer} label={titre}>
  <form class="formulaire" onsubmit={(e) => { e.preventDefault(); if (valide) onvalider(); }}>
    <h2>{titre}</h2>
    {@render children()}
    <button type="submit" class="noir" disabled={!valide}>Enregistrer</button>
  </form>
  {#if onsupprimer}<Supprimer {quoi} {onsupprimer} />{/if}
</Volet>
