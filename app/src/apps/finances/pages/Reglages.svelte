<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { dire } from '../../../ui/toast.svelte.ts';
  import PaieForm from '../composants/PaieForm.svelte';
  import Enveloppes from '../composants/Enveloppes.svelte';
  import { onglets } from '../onglets.ts';

  let formulaire = $state<PaieForm>();
</script>

<Coque titre="Ma paie" surtitre="Réglages" retour="/finances" onglets={onglets('jour')}
  action={{ label: 'Enregistrer ma paie', onclick: () => { if (formulaire?.enregistrer()) dire('Paie enregistrée'); } }}>
  <PaieForm bind:this={formulaire} />
  <Enveloppes />
  <a class="carte ligne" href="/finances/factures"><span class="grand"><b>Mes factures</b><span class="petit">Loyer, téléphone, abonnements</span></span><span aria-hidden="true">›</span></a>
</Coque>
