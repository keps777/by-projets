<script lang="ts">
  // Un message relu et corrigé, puis copié ou partagé par le téléphone : rien ne part tout seul (spec §43).
  import type { Snippet } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { lienWhatsApp } from '../textes.ts';

  let { titre, message, onfermer, children = undefined }: { titre: string; message: string; onfermer: () => void; children?: Snippet } = $props();
  let texte = $state((() => message)());

  async function copier() {
    try { await navigator.clipboard.writeText(texte); dire('Message copié'); }
    catch { dire('Copie impossible : sélectionne le texte'); }
  }
  async function partager() {
    if (!navigator.share) return copier();
    try { await navigator.share({ text: texte }); } catch { /* partage annulé */ }
  }
</script>

<Volet ouvert {onfermer} label={titre}>
  <div class="forme">
    <h2>{titre}</h2>
    <textarea class="champ" aria-label="Message" rows="6" bind:value={texte}></textarea>
    <button type="button" class="valider" disabled={!texte.trim()} onclick={partager}>Partager</button>
    <div class="deux">
      <button type="button" class="contour" disabled={!texte.trim()} onclick={copier}>Copier</button>
      <a class="contour" href={lienWhatsApp(texte)} target="_blank" rel="noopener">WhatsApp</a>
    </div>
    <p class="rappel">C’est toi qui choisis à qui l’envoyer.</p>
    {@render children?.()}
  </div>
</Volet>
