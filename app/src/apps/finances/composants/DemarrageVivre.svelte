<script lang="ts">
  // Pas 5 : les enveloppes, avec en direct ce qui reste de la paie.
  import { nouveau } from '../depot.ts';
  import { dollars } from '../logique/argent.ts';
  import { dateLongue } from '../logique/dates.ts';
  import type { preparer, Saisie } from '../logique/demarrage.ts';
  import { parts, proposer } from '../logique/repartition.ts';
  import Montant from './Montant.svelte';

  let { saisie = $bindable(), plan }: { saisie: Saisie; plan: ReturnType<typeof preparer> } = $props();
  const p = $derived(parts(proposer(plan.premiere, plan)));
</script>

<p class="vide">Une enveloppe est une part de la paie pour vivre. Ce que tu peux dépenser chaque jour en vient.</p>
{#each saisie.enveloppes as e, i (e.id)}
  <div class="rangee">
    <input class="champ" aria-label={`Nom de l’enveloppe ${i + 1}`} placeholder="Nom" bind:value={e.nom} maxlength="40" />
    <input class="champ" aria-label={`Montant par paie : ${e.nom || 'enveloppe ' + (i + 1)}`} inputmode="decimal" placeholder="0 $" bind:value={e.montant} />
  </div>
{/each}
<button type="button" class="lien" onclick={() => saisie.enveloppes.push({ id: nouveau(), nom: '', montant: '' })}>+ Une autre enveloppe</button>

<div class="carte bilan" aria-live="polite">
  <span class="ligne"><span class="grand">Paie</span><span>{dollars(plan.reglages.paie)}</span></span>
  <span class="ligne"><span class="grand">Donner</span><span>− {dollars(p.donner)}</span></span>
  <span class="ligne"><span class="grand">Factures</span><span>− {dollars(p.charges)}</span></span>
  <span class="ligne"><span class="grand">Objectifs</span><span>− {dollars(p.objectifs)}</span></span>
  <span class="ligne"><span class="grand">Vivre</span><span>− {dollars(p.vivre)}</span></span>
  <span class="ligne total"><b class="grand">{p.reste < 0 ? 'Il manque' : 'Reste libre'}</b><span class="somme">{dollars(Math.abs(p.reste))}</span></span>
</div>
{#if p.reste < 0}<p class="alerte">Ça ne rentre pas. Baisse une enveloppe ou un objectif ; tu pourras aussi réduire les objectifs d’un geste le jour de paie.</p>{/if}

{#if plan.entamee}
  <h2 class="titre-bloc">D’ici le {dateLongue(plan.premiere)}</h2>
  <Montant libelle="Il te reste combien pour vivre ? (vide : la part des jours restants)" bind:valeur={saisie.vivre} />
  {#if plan.factures.length}<Montant libelle="Déjà gardé pour les factures" bind:valeur={saisie.reserve} />{/if}
{/if}

<style>
  .rangee { display: grid; grid-template-columns: 1fr 120px; gap: 10px; margin-bottom: 10px; }
  .bilan { margin-top: 14px; }
  .bilan .ligne { padding: 3px 0; font-size: 15px; }
  .total { border-top: 1px solid var(--trait); margin-top: 6px; }
</style>
