<script lang="ts">
  // Supprimer en deux appuis.
  let { quoi, onsupprimer }: { quoi: string; onsupprimer: () => void } = $props();
  let sur = $state(false);
</script>

<button type="button" class="supprimer" onclick={() => (sur ? onsupprimer() : (sur = true))}>{sur ? `Oui, supprimer ${quoi}` : 'Supprimer'}</button>
