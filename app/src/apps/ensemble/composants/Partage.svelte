<script lang="ts">
  // Un message préparé : relu, puis copié ou ouvert dans WhatsApp par moi. Rien ne part seul.
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { lienMessage } from '../messages.ts';

  let { texte, tel = '', fermer }: { texte: string | null; tel?: string; fermer: () => void } = $props();
  let message = $state('');
  $effect(() => { const t = texte; if (t !== null) untrack(() => { message = t; }); });

  async function copier() {
    try { await navigator.clipboard.writeText(message); dire('Message copié'); fermer(); }
    catch { dire('Copie impossible'); }
  }
</script>

<Volet ouvert={texte !== null} onfermer={fermer} label="Message à envoyer">
  <div class="forme">
    <h2 class="serif-titre">Ton message</h2>
    <textarea class="champ" rows="6" aria-label="Message" bind:value={message}></textarea>
    <a class="noir bouton" href={lienMessage(message, tel)} target="_blank" rel="noopener">Ouvrir dans WhatsApp</a>
    <button type="button" class="second" onclick={copier}>Copier</button>
    <p class="petit centre">Rien ne part sans toi.</p>
  </div>
</Volet>

<style>
  .bouton { display: flex; align-items: center; justify-content: center; text-decoration: none; box-sizing: border-box; }
  p { margin: 0; }
</style>
