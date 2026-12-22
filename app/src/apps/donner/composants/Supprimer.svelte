<script lang="ts">
  // Deux appuis pour effacer.
  let { libelle, confirmer }: { libelle: string; confirmer: () => void } = $props();
  let arme = $state(false);
</script>

<div class="dn-liens">
  <button type="button" class="lien gris" onclick={() => (arme ? confirmer() : (arme = true))}>{arme ? 'Confirmer la suppression' : libelle}</button>
  {#if arme}<button type="button" class="lien gris" onclick={() => (arme = false)}>Garder</button>{/if}
</div>
