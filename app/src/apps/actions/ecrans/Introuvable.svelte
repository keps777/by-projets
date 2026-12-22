<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { onglets } from '../onglets.ts';
</script>

<Coque titre="Introuvable" retour="/actions" onglets={onglets('jour')}><p class="discret">Cette page n’existe plus.</p></Coque>
