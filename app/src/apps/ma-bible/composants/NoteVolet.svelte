<script lang="ts">
  // La note d'un passage surligné.
  import Volet from '../../../ui/Volet.svelte';

  let { ouvert, titre, texte, onenregistrer, onfermer }: { ouvert: boolean; titre: string; texte: string; onenregistrer: (t: string) => void; onfermer: () => void } = $props();
  let saisie = $state('');
  let champ = $state<HTMLTextAreaElement>();
  $effect(() => { if (ouvert) saisie = texte; });
  $effect(() => { if (ouvert && champ) champ.focus({ preventScroll: true }); });
</script>

<Volet {ouvert} {onfermer} label="Note">
  <h2>{titre}</h2>
  <textarea class="champ" rows="5" aria-label="Ta note" placeholder="Ce que ce passage te dit" bind:this={champ} bind:value={saisie}></textarea>
  <button type="button" class="choix fort" disabled={!saisie.trim()} onclick={() => onenregistrer(saisie)}>Enregistrer la note</button>
  {#if texte}<button type="button" class="choix danger" onclick={() => onenregistrer('')}>Supprimer la note</button>{/if}
</Volet>
