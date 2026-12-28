<script lang="ts">
  // Un bouton qui copie un texte et le dit.
  import { dire } from '../../../ui/toast.svelte.ts';
  let { texte, label, fait = 'Copié' }: { texte: string; label: string; fait?: string } = $props();
  async function copier() {
    try { await navigator.clipboard.writeText(texte); dire(fait); }
    catch { dire('Copie impossible : sélectionne le texte'); }
  }
</script>

<button type="button" class="contour" disabled={!texte.trim()} onclick={copier}>{label}</button>
