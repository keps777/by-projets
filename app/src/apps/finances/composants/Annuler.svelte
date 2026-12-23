<script lang="ts">
  import { annulation } from '../etat.svelte.ts';
</script>

{#if annulation.dernier}
  <div class="signet annuler" role="status">
    <span>{annulation.dernier.texte}</span>
    <button type="button" onclick={() => annulation.annuler()}>Annuler</button>
  </div>
{/if}

<style>
  .annuler { position: fixed; bottom: calc(var(--bas-sûr) + 138px); left: 16px; right: 16px; z-index: 60; display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 52px; padding: 4px 8px 4px 18px; border-radius: 16px; background: var(--encre); color: var(--papier); font-size: 14px; }
  .annuler button { min-height: 44px; padding: 0 14px; background: none; border: 0; color: var(--papier); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
</style>
