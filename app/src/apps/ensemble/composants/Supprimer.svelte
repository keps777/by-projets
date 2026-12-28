<script lang="ts">
  // Supprimer en deux touches.
  let { label, faire, encore = 'Toucher encore pour supprimer' }: { label: string; faire: () => void; encore?: string } = $props();
  let sur = $state(false);
</script>

<button type="button" class="lien gris" onclick={() => { if (sur) { sur = false; faire(); } else sur = true; }}>{sur ? encore : label}</button>
