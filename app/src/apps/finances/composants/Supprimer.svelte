<script lang="ts">
  // Supprimer en deux gestes.
  let { libelle = 'Supprimer', onconfirme }: { libelle?: string; onconfirme: () => void } = $props();
  let arme = $state(false);
</script>

<button type="button" class="lien gris" onclick={() => (arme ? onconfirme() : (arme = true))} onblur={() => (arme = false)}>
  {arme ? 'Toucher encore pour confirmer' : libelle}
</button>
