<script lang="ts">
  // La barre « Annuler », au-dessus du bouton principal.
  import { annulation } from '../annulation.svelte.ts';
</script>

{#if annulation.offre}
  <div class="signet annuler" role="status">
    <span>{annulation.offre.texte}</span>
    <button type="button" onclick={() => annulation.faire()}>Annuler</button>
  </div>
{/if}

<style>
  .annuler { position: fixed; z-index: 20; left: 20px; right: 20px; bottom: calc(var(--bas-sûr) + 130px); display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 6px 8px 6px 18px; border: 1px solid var(--gris); border-radius: 14px; background: var(--carte-papier); font-size: 15px; }
  button { min-height: 44px; padding: 0 14px; background: none; border: 0; font-weight: 700; color: var(--encre); text-decoration: underline; text-underline-offset: 3px; }
</style>
