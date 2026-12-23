<script lang="ts">
  // Pas 3 : les factures. Les noms sont proposés, jamais les montants.
  import { nouveau } from '../depot.ts';
  import { vue } from '../etat.svelte.ts';
  import { dollars, libelleSur, lireMontant, REFUS_NUMERO } from '../logique/argent.ts';
  import { dateLongue } from '../logique/dates.ts';
  import type { preparer, Saisie } from '../logique/demarrage.ts';
  import { partReguliere } from '../logique/factures.ts';
  import { RYTHMES } from '../rythmes.ts';
  import Montant from './Montant.svelte';
  import type { Rythme } from '../logique/types.ts';

  let { saisie = $bindable(), plan }: { saisie: Saisie; plan: ReturnType<typeof preparer> } = $props();
  let nom = $state('');
  let montant = $state('');
  let rythme = $state<Rythme>('mois');
  let debut = $state(vue.jour);
  let erreur = $state('');
  const idees = ['Loyer', 'Téléphone', 'Internet', 'Transport', 'Assurance'];
  const part = $derived(plan.factures.reduce((t, f) => t + partReguliere(f), 0));

  /** Ajoute la facture en cours de saisie ; faux si elle est incomplète. */
  export function ajouter(): boolean {
    const titre = nom.trim(), cents = lireMontant(montant);
    if (!titre && !montant.trim()) return true;
    if (!titre) erreur = 'Donne un nom à la facture.';
    else if (!libelleSur(titre)) erreur = REFUS_NUMERO;
    else if (!cents) erreur = `Écris le montant de « ${titre} » (ou efface le nom).`;
    else if (!debut) erreur = 'Choisis la prochaine date.';
    else {
      saisie.factures.push({ id: nouveau(), nom: titre, montant, rythme, debut });
      nom = ''; montant = ''; rythme = 'mois'; erreur = '';
      return true;
    }
    return false;
  }
</script>

{#each saisie.factures as f, i (f.id)}
  <div class="carte ligne">
    <span class="grand"><b>{f.nom}</b><span class="petit">{RYTHMES.find(([k]) => k === f.rythme)?.[1]} · {dateLongue(f.debut)}</span></span>
    <span class="somme">{dollars(lireMontant(f.montant) ?? 0)}</span>
    <button type="button" class="lien gris" aria-label={`Retirer ${f.nom}`} onclick={() => saisie.factures.splice(i, 1)}>✕</button>
  </div>
{:else}
  <p class="vide">Loyer, téléphone, abonnements. Elles sont mises de côté sur chaque paie, avant ce que tu peux dépenser.</p>
{/each}

<div class="choix">
  {#each idees.filter((n) => !saisie.factures.some((f) => f.nom === n)) as n (n)}<button type="button" class="puce" onclick={() => (nom = n)}>{n}</button>{/each}
</div>
<label class="bloc"><span>Nom de la facture</span><input class="champ" bind:value={nom} maxlength="40" /></label>
<Montant libelle="Montant de la facture" bind:valeur={montant} />
<div class="choix" role="group" aria-label="Rythme">
  {#each RYTHMES as [k, n] (k)}<button type="button" class="puce" aria-pressed={rythme === k} onclick={() => (rythme = k)}>{n}</button>{/each}
</div>
<label class="bloc"><span>Prochaine date</span><input class="champ" type="date" bind:value={debut} /></label>
{#if erreur}<p class="alerte" role="alert">{erreur}</p>{/if}
<button type="button" class="puce" onclick={ajouter}>Ajouter la facture</button>

{#if part}
  <label class="coche"><input type="checkbox" bind:checked={saisie.lisser} /> Lisser : garder environ {dollars(part)} sur chaque paie</label>
  <p class="vide">Sans lissage, le loyer pèse entièrement sur une paie sur deux. Avec, chaque paie en garde une part (mensuel × 12 ÷ 26).</p>
{/if}
