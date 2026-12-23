<script lang="ts">
  // La paie : une date connue, le montant, la dîme et l'offrande.
  import { ecrireReglages } from '../depot.ts';
  import { champ, lireMontant } from '../logique/argent.ts';
  import { vue } from '../etat.svelte.ts';
  import Montant from './Montant.svelte';

  let { onfait = () => {} }: { onfait?: () => void } = $props();
  const r = vue.tout.reglages;
  let date = $state(r?.ref ?? vue.jour);
  let montant = $state(champ(r?.paie ?? 0));
  let dime = $state(String(r?.dimePct ?? 10).replace('.', ','));
  let offrande = $state(champ(r?.offrande ?? 0));
  let erreur = $state('');

  export function enregistrer(): boolean {
    const paie = lireMontant(montant), pct = Number(dime.replace(',', '.')), off = offrande.trim() ? lireMontant(offrande) : 0;
    if (!date) erreur = 'Choisis la date d’une paie.';
    else if (!paie) erreur = 'Écris le montant de ta paie.';
    else if (!(pct >= 0 && pct <= 100)) erreur = 'La dîme est un pourcentage entre 0 et 100.';
    else if (off === null) erreur = 'L’offrande n’est pas un montant.';
    else {
      erreur = '';
      // Le reste (lissage, réserve) est gardé ; la période entamée n'a plus de sens si le rythme change.
      ecrireReglages({ ...vue.tout.reglages, ref: date, paie, dimePct: pct, offrande: off, ...(date !== r?.ref ? { depart: null } : {}) });
      onfait();
      return true;
    }
    return false;
  }
</script>

<label class="bloc"><span>Date d’une paie (la dernière ou la prochaine)</span><input class="champ" type="date" bind:value={date} /></label>
<Montant libelle="Montant d’une paie" bind:valeur={montant} />
<div class="deux">
  <label class="bloc"><span>Dîme (% de la paie)</span><input class="champ" inputmode="decimal" bind:value={dime} /></label>
  <Montant libelle="Offrande par paie" bind:valeur={offrande} />
</div>
{#if erreur}<p class="alerte" role="alert">{erreur}</p>{/if}
