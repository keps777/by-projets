<script lang="ts">
  // Un texte d'invitation à relire, puis à copier ou partager soi-même : aucun envoi automatique.
  import { toasts } from '../../../ui/toast.svelte.ts';

  let { depart }: { depart: string } = $props();
  // svelte-ignore state_referenced_locally
  let texte = $state(depart);
  const partageable = typeof navigator !== 'undefined' && !!navigator.share;

  async function copier() {
    try { await navigator.clipboard.writeText(texte); toasts.dire('Message copié.'); }
    catch { toasts.dire('Copie impossible : sélectionne le texte et copie-le.', 4000); }
  }
  async function partager() {
    try { await navigator.share({ text: texte }); } catch { /* partage annulé */ }
  }
</script>

<textarea class="champ" rows="6" aria-label="Message d’invitation" bind:value={texte}></textarea>
<div class="trois">
  <button type="button" class="puce" onclick={copier}>Copier</button>
  {#if partageable}<button type="button" class="puce" onclick={partager}>Partager</button>{/if}
  <a class="puce" href="https://wa.me/?text={encodeURIComponent(texte)}" target="_blank" rel="noopener">WhatsApp</a>
</div>

<style>
  .champ { width: 100%; }
  .trois { display: flex; gap: 8px; margin-top: 10px; }
  .trois > * { flex: 1; min-height: 44px; display: flex; align-items: center; justify-content: center; text-decoration: none; }
</style>
