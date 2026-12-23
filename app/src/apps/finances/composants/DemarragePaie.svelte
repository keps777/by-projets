<script lang="ts">
  // Pas 1 et 2 : la paie, puis ce que je donne.
  import { dollars } from '../logique/argent.ts';
  import type { preparer, Saisie } from '../logique/demarrage.ts';
  import { dateLongue } from '../logique/dates.ts';
  import { dimeDe } from '../logique/repartition.ts';
  import Montant from './Montant.svelte';

  let { saisie = $bindable(), plan, etape }: { saisie: Saisie; plan: ReturnType<typeof preparer>; etape: number } = $props();
</script>

{#if etape === 0}
  <p class="vide">Deux minutes, cinq pas. Ta paie arrive toutes les deux semaines : on la partage avant de la dépenser.</p>
  <Montant libelle="Montant d’une paie (ce qui arrive vraiment)" bind:valeur={saisie.paie} />
  <label class="bloc"><span>Date de ta prochaine paie (aujourd’hui si elle arrive aujourd’hui)</span><input class="champ" type="date" bind:value={saisie.date} /></label>
{:else}
  <p class="vide">La dîme se calcule sur chaque paie. L’offrande est un montant fixe par paie ; laisse vide si tu préfères décider à chaque fois.</p>
  <label class="bloc"><span>Dîme (% de la paie)</span><input class="champ" inputmode="decimal" bind:value={saisie.dime} /></label>
  <Montant libelle="Offrande par paie" bind:valeur={saisie.offrande} />
  <div class="carte ligne">
    <span class="grand"><b>À donner par paie</b><span class="petit">Dîme {dollars(dimeDe(plan.reglages.paie, plan.reglages.dimePct))} + offrande {dollars(plan.reglages.offrande)}</span></span>
    <span class="somme">{dollars(dimeDe(plan.reglages.paie, plan.reglages.dimePct) + plan.reglages.offrande)}</span>
  </div>
  {#if plan.entamee}
    <label class="coche"><input type="checkbox" bind:checked={saisie.dejaDonne} /> C’est déjà donné pour la paie du {dateLongue(plan.entamee)}</label>
  {/if}
{/if}
