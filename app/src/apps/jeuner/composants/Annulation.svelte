<script lang="ts">
  // La barre « Annuler », au-dessus du bouton principal.
  import { tick } from 'svelte';
  import { annulation } from '../annulation.svelte.ts';

  /** La page affichée : la barre se replace quand elle change. */
  let { page }: { page: string } = $props();

  // La barre se pose juste au-dessus du pied de l'écran, quel que soit son nombre de boutons.
  let bas = $state(130);
  $effect(() => {
    void page;
    if (annulation.offre) void tick().then(() => { bas = (document.querySelector('.coque footer')?.clientHeight ?? 0) + 8; });
  });
</script>

{#if annulation.offre}
  <div class="signet annuler" role="status" style:bottom="{bas}px">
    <span>{annulation.offre.texte}</span>
    <button type="button" onclick={() => annulation.faire()}>Annuler</button>
  </div>
{/if}

<style>
  .annuler { position: fixed; z-index: 20; left: 20px; right: 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 6px 8px 6px 18px; border: 1px solid var(--gris); border-radius: 14px; background: var(--carte-papier); font-size: 15px; }
  button { min-height: 44px; padding: 0 14px; background: none; border: 0; font-weight: 700; color: var(--encre); text-decoration: underline; text-underline-offset: 3px; }
</style>
