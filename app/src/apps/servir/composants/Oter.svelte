<script lang="ts">
  // Supprimer en deux temps.
  let { label = 'Supprimer', sur = 'Toucher encore pour supprimer', onoter }: { label?: string; sur?: string; onoter: () => void } = $props();
  let pret = $state(false);
</script>

<button type="button" class="lien gris" onclick={() => { if (pret) { pret = false; onoter(); } else pret = true; }}>{pret ? sur : label}</button>
