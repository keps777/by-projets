<script lang="ts">
  import Picto from './Picto.svelte';
  let { voir = $bindable(false), montrer = 'Voir les montants', masquer = 'Masquer les montants' }: { voir?: boolean; montrer?: string; masquer?: string } = $props();
</script>

<button type="button" class="dn-oeil" onclick={() => (voir = !voir)}><Picto nom="oeil" taille={16} />{voir ? masquer : montrer}</button>
