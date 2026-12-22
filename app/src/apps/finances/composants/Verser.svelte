<script lang="ts">
  // Ajouter une somme à un objectif (ou en retirer une).
  import { dire } from '../../../ui/toast.svelte.ts';
  import { ecrireVersement, nouveau } from '../depot.ts';
  import { vue, type ObjectifSuivi } from '../etat.svelte.ts';
  import { dollars, lireMontant } from '../logique/argent.ts';
  import Montant from './Montant.svelte';

  let { objectif, onfait }: { objectif: ObjectifSuivi; onfait: () => void } = $props();
  let saisie = $state('');
  let erreur = $state('');

  function verser(signe: 1 | -1) {
    const cents = lireMontant(saisie);
    if (!cents) { erreur = 'Écris un montant.'; return; }
    if (signe < 0 && cents > objectif.mis) { erreur = `Il n’y a que ${dollars(objectif.mis)} à retirer.`; return; }
    ecrireVersement({ id: nouveau(), objectif: objectif.id, jour: vue.jour, cents: signe * cents });
    dire(signe > 0 ? 'Mis de côté' : 'Retiré');
    onfait();
  }
</script>

<div class="carte">
  <Montant libelle={`Somme pour « ${objectif.nom} »`} bind:valeur={saisie} />
  {#if erreur}<p class="alerte" role="alert">{erreur}</p>{/if}
  <div class="choix">
    <button type="button" class="puce" aria-pressed="true" onclick={() => verser(1)}>Mettre de côté</button>
    <button type="button" class="puce" onclick={() => verser(-1)}>Retirer</button>
    <button type="button" class="lien gris" onclick={onfait}>Annuler</button>
  </div>
</div>
