<script lang="ts">
  // Supprimer en deux appuis.
  let { label = 'Supprimer', onoter }: { label?: string; onoter: () => void } = $props();
  let sur = $state(false);
</script>

<button type="button" class="lien gris" onclick={() => { if (sur) { sur = false; onoter(); } else sur = true; }}>{sur ? 'Toucher encore pour supprimer' : label}</button>
