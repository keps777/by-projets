<script lang="ts">
  // Les montants sont masqués à l'ouverture de l'écran ; on les affiche à la demande.
  let { voir = $bindable(false) }: { voir?: boolean } = $props();
</script>

<button type="button" class="puce voir" aria-pressed={voir} onclick={() => (voir = !voir)}>{voir ? 'Masquer les montants' : 'Afficher les montants'}</button>

<style>
  .voir { display: block; margin: 0 0 16px auto; min-height: 44px; border-radius: 22px; }
</style>
