<script lang="ts">
  // Pas 4 : maison, mariage, urgence, avec ce qu'il faut par paie.
  import { dollars, lireMontant } from '../logique/argent.ts';
  import { moisAnnee } from '../logique/dates.ts';
  import type { preparer, Saisie } from '../logique/demarrage.ts';
  import { paiesRestantes, requisParPaie } from '../logique/objectifs.ts';
  import Montant from './Montant.svelte';

  let { saisie = $bindable(), plan }: { saisie: Saisie; plan: ReturnType<typeof preparer> } = $props();
  const suivi = (id: string) => {
    const o = plan.objectifs.find((x) => x.id === id);
    return o ? { o, requis: requisParPaie(o, o.deja, plan.reglages.ref, plan.premiere), n: paiesRestantes(o, plan.reglages.ref, plan.premiere) } : null;
  };
  const total = $derived(plan.objectifs.reduce((t, o) => t + requisParPaie(o, o.deja, plan.reglages.ref, plan.premiere), 0));
</script>

<p class="vide">Écris le montant visé : l’application calcule ce qu’il faut mettre de côté par paie. Un montant vide, et l’objectif est passé.</p>
{#each saisie.objectifs as o (o.id)}
  {@const s = suivi(o.id)}
  <fieldset class="carte">
    <legend class="sr">{o.nom}</legend>
    <label class="bloc"><span>Nom</span><input class="champ" bind:value={o.nom} maxlength="40" /></label>
    <Montant libelle={`Montant visé : ${o.nom}`} bind:valeur={o.cible} />
    {#if lireMontant(o.cible)}
      <div class="deux">
        <label class="bloc"><span>Pour quand</span><input class="champ" type="month" bind:value={o.echeance} /></label>
        <Montant libelle="Déjà mis de côté" bind:valeur={o.deja} />
      </div>
      {#if s}
        <p class="alerte">{s.o.deja >= s.o.cible ? 'Déjà atteint.' : s.n ? `${dollars(s.requis)} par paie (${s.n} paies jusqu’à ${moisAnnee(s.o.echeance)})` : 'Aucune paie avant ce mois : choisis une date plus loin.'}</p>
      {/if}
    {/if}
  </fieldset>
{/each}
{#if total}<div class="carte ligne"><span class="grand"><b>Pour tout tenir</b><span class="petit">Sur une paie de {dollars(plan.reglages.paie)}</span></span><span class="somme">{dollars(total)}</span></div>{/if}
