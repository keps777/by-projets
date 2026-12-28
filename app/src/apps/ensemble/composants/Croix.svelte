<script lang="ts">
  // Retirer une ligne, en deux touches.
  let { label, faire }: { label: string; faire: () => void } = $props();
  let sur = $state(false);
</script>

<button type="button" class:sur aria-label={sur ? `${label} : toucher encore pour supprimer` : label}
  onclick={() => { if (sur) { sur = false; faire(); } else sur = true; }} onblur={() => (sur = false)}>{sur ? 'Supprimer ?' : '×'}</button>

<style>
  button { flex: none; min-width: 44px; min-height: 44px; padding: 0; background: none; border: 0; color: var(--gris); font-size: 22px; }
  .sur { font-size: 13px; font-weight: 700; color: var(--rouge); }
</style>
