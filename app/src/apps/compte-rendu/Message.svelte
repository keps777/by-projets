<script lang="ts">
  // Aperçu exact de ce qui partira.
  import { copier } from './partage.ts';
  let { texte, oncopie }: { texte: string; oncopie?: () => void } = $props();
  async function copierLeTexte() { if (await copier(texte)) oncopie?.(); }
</script>

<section aria-label="Le message">
  <h2 class="rubrique">Le message</h2>
  <p class="bulle" data-testid="message">{texte}</p>
  <button type="button" class="lien" onclick={copierLeTexte}>Copier le texte</button>
</section>

<style>
  section { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
  h2.rubrique { font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; margin-bottom: 4px; }
  .bulle { width: 100%; box-sizing: border-box; margin: 0; padding: 14px 0; border-top: 1px solid var(--trait); border-bottom: 1px solid var(--trait); font-size: 14px; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; user-select: text; -webkit-user-select: text; }
  .lien { min-height: 44px; }
</style>
