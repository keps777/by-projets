<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { dire } from '../../../ui/toast.svelte.ts';
  import PaieForm from '../composants/PaieForm.svelte';
  import Enveloppes from '../composants/Enveloppes.svelte';
  import { onglets } from '../onglets.ts';
  import { ecrireReglages } from '../depot.ts';
  import { discretion, vue } from '../etat.svelte.ts';
  import { champ, lireMontant } from '../logique/argent.ts';
  import Montant from '../composants/Montant.svelte';
  import { exporter } from '../exporter.ts';

  const r = $derived(vue.tout.reglages);
  let reserve = $state(champ(vue.tout.reglages?.reserve ?? 0));
  function garderReserve(v: string) {
    const c = v.trim() ? lireMontant(v) : 0;
    if (r && c !== null) ecrireReglages({ ...r, reserve: c });
  }

  let formulaire = $state<PaieForm>();
</script>

<Coque titre="Ma paie" surtitre="Réglages" retour="/finances" onglets={onglets('jour')}
  action={{ label: 'Enregistrer ma paie', onclick: () => { if (formulaire?.enregistrer()) dire('Paie enregistrée'); } }}>
  <PaieForm bind:this={formulaire} />
  <Enveloppes />
  {#if r}
    <h2 class="titre-bloc">Factures</h2>
    <label class="coche"><input type="checkbox" checked={r.lisser !== false} onchange={(e) => ecrireReglages({ ...r, lisser: e.currentTarget.checked })} /> Lisser les factures sur les paies</label>
    <Montant libelle="Déjà gardé pour les factures au départ" bind:valeur={reserve} onsaisie={garderReserve} />
  {/if}
  <a class="carte ligne" href="/finances/factures"><span class="grand"><b>Mes factures</b><span class="petit">Loyer, téléphone, abonnements</span></span><span aria-hidden="true">›</span></a>
  <h2 class="titre-bloc">Cet appareil</h2>
  <label class="coche"><input type="checkbox" checked={discretion.masque} onchange={() => discretion.basculer()} /> Masquer les montants</label>
  <button type="button" class="puce" onclick={() => exporter($state.snapshot(vue.tout) as typeof vue.tout)}>Exporter en CSV</button>
  <p class="vide">Dépenses, revenus, dons, versements et paies, lisibles dans un tableur.</p>
</Coque>
