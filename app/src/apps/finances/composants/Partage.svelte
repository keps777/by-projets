<script lang="ts">
  // Le partage d'une paie, ligne par ligne, avec la raison de chaque montant.
  import { dollars } from '../logique/argent.ts';
  import type { Echeance } from '../logique/factures.ts';
  import { dateLongue } from '../logique/dates.ts';
  import { placerReste, reduireObjectifs, type Parts } from '../logique/repartition.ts';
  import type { Enveloppe, Objectif, Paie } from '../logique/types.ts';

  let { paie, parts, factures, reserve, part, lisser, enveloppes, objectifs, onchange }: {
    paie: Paie; parts: Parts; factures: Echeance[]; reserve: number; part: number; lisser: boolean;
    enveloppes: Enveloppe[]; objectifs: Objectif[]; onchange: ((p: Paie) => void) | null;
  } = $props();
  const detailObjectifs = $derived(objectifs.filter((o) => paie.objectifs[o.id]).map((o) => `${o.nom} ${dollars(paie.objectifs[o.id])}`).join(' · '));
  const detailVivre = $derived(enveloppes.map((e) => `${e.nom} ${dollars(paie.enveloppes[e.id] ?? 0)}`).join(' · '));
  const dues = $derived(factures.map((f) => `${f.facture.nom} ${dollars(f.facture.cents)} le ${dateLongue(f.jour)}`).join(' · '));
  const placable = $derived([
    ...objectifs.map((o) => ({ ou: 'objectifs' as const, id: o.id, nom: o.nom })),
    ...enveloppes.map((e) => ({ ou: 'enveloppes' as const, id: e.id, nom: e.nom }))
  ]);
</script>

<ol class="partage">
  <li class="carte">
    <span class="ligne"><span class="grand"><b>1 · Donner</b></span><span class="somme">{dollars(parts.donner)}</span></span>
    <span class="petit">Dîme {dollars(paie.dime)} · offrande {dollars(paie.offrande)}</span>
  </li>
  <li class="carte">
    <span class="ligne"><span class="grand"><b>2 · Factures</b></span><span class="somme">{dollars(parts.charges)}</span></span>
    <span class="petit">{dues || 'Aucune facture dans ces deux semaines.'}</span>
    {#if lisser}<span class="petit">Lissées : une part par paie. Réserve déjà gardée : {dollars(reserve)}{#if paie.echu !== undefined}, après cette paie : {dollars(Math.max(0, reserve + parts.charges - paie.echu))}{/if}.</span>{/if}
    {#if lisser && paie.echu !== undefined && paie.charges > part && paie.charges === paie.echu - reserve}<span class="petit">Plus que la part habituelle ({dollars(part)}) : la réserve ne couvre pas encore les factures de ces deux semaines.</span>{/if}
  </li>
  <li class="carte">
    <span class="ligne"><span class="grand"><b>3 · Objectifs</b></span><span class="somme">{dollars(parts.objectifs)}</span></span>
    <span class="petit">{detailObjectifs || 'Rien à mettre de côté.'}</span>
  </li>
  <li class="carte">
    <span class="ligne"><span class="grand"><b>4 · À vivre</b></span><span class="somme">{dollars(parts.vivre)}</span></span>
    <span class="petit">{detailVivre || 'Aucune enveloppe.'}</span>
  </li>
</ol>

{#if parts.reste < 0}
  <p class="alerte" role="alert">La répartition dépasse la paie de {dollars(-parts.reste)}.</p>
  {#if onchange && parts.objectifs}<button type="button" class="puce" onclick={() => onchange(reduireObjectifs(paie))}>Réduire les objectifs à ce qui reste</button>{/if}
{:else if parts.reste > 0}
  <p class="alerte">Non réparti : {dollars(parts.reste)}</p>
  {#if onchange && placable.length}
    <div class="choix" role="group" aria-label="Placer le reste">
      {#each placable as x (x.id)}<button type="button" class="puce" onclick={() => onchange(placerReste(paie, x.ou, x.id))}>→ {x.nom}</button>{/each}
    </div>
  {/if}
{:else}
  <p class="alerte">Chaque dollar a sa place.</p>
{/if}

<style>
  .partage { list-style: none; padding: 0; margin: 0 0 4px; }
</style>
