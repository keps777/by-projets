<script lang="ts">
  // La méditation en texte, dans son format : copier ou envoyer (spec §21).
  import { dire } from '../../ui/toast.svelte.ts';
  import Volet from '../../ui/Volet.svelte';

  let { ouvert, texte, onfermer }: { ouvert: boolean; texte: string; onfermer: () => void } = $props();
  const envoi = typeof navigator !== 'undefined' && !!navigator.share;

  async function copier() {
    try { await navigator.clipboard.writeText(texte); dire('Méditation copiée'); }
    catch { dire('Copie impossible : sélectionne le texte et copie-le'); }
  }
  async function envoyer() {
    try { await navigator.share({ text: texte }); onfermer(); } catch { /* envoi annulé */ }
  }
</script>

<Volet {ouvert} {onfermer} label="Partager la méditation">
  <h2>Partager</h2>
  <pre aria-label="Texte à partager">{texte}</pre>
  {#if envoi}<button type="button" class="second" onclick={envoyer}>Envoyer…</button>{/if}
  <button type="button" class="noir" onclick={copier}>Copier le texte</button>
</Volet>

<style>
  h2 { font-size: 28px; }
  pre { flex: none; max-height: 45dvh; overflow: auto; margin: 0; padding: 12px 0; border-top: 1px solid var(--encre); border-bottom: 1px solid var(--trait); white-space: pre-wrap; overflow-wrap: anywhere; font-family: var(--sans); font-size: 14px; line-height: 1.5; user-select: text; -webkit-user-select: text; }
  button { flex: none; min-height: 54px; border-radius: 16px; font-size: 16px; font-weight: 600; border: 1px solid var(--encre); }
  .noir { background: var(--encre); color: var(--papier); }
  .second { background: none; color: var(--encre); }
</style>
