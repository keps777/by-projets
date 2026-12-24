<script lang="ts">
  import { untrack } from 'svelte';
  import Feuille from '../portails/Feuille.svelte';
  import { adresseSure } from '../portails/adresses.ts';
  import { enregistrerCreation, supprimerCreation } from '../portails/depot.ts';
  import type { Lien } from '../portails/liens.ts';
  import type { Creation } from '../portails/ouvrage.ts';

  let { creation, ateliers, onfermer, onajoute }: { creation: Creation | null; ateliers: Lien[]; onfermer: () => void; onajoute: (id: string) => void } = $props();
  const depart = untrack(() => creation);
  let nom = $state(depart?.nom ?? '');
  let atelier = $state(untrack(() => depart?.atelier ?? ateliers[0]?.id ?? ''));
  let lien = $state(depart?.lien ?? '');
  let echeance = $state(depart?.echeance ?? '');
  let note = $state(depart?.note ?? '');
  const refuse = $derived(!!lien.trim() && !adresseSure(lien));

  function enregistrer() {
    const id = enregistrerCreation({ id: depart?.id, nom, atelier, lien, echeance: echeance || null, note });
    if (id && !depart) onajoute(id);
    onfermer();
  }
</script>

<Feuille titre={depart ? 'Corriger la création' : 'Nouvelle création'} valide={!!nom.trim() && !refuse} onvalider={enregistrer} {onfermer}
  quoi="cette création" onsupprimer={depart ? () => { supprimerCreation(depart.id); onfermer(); } : undefined}>
  <label><span class="rubrique">Nom</span><input class="champ" type="text" maxlength="80" bind:value={nom} /></label>
  <div class="groupe" role="group" aria-label="Atelier">
    <span class="rubrique">Atelier</span>
    <div class="puces">
      {#each ateliers as a (a.id)}<button type="button" class="puce" aria-pressed={atelier === a.id} onclick={() => (atelier = atelier === a.id ? '' : a.id)}>{a.nom}</button>{/each}
    </div>
  </div>
  <label><span class="rubrique">Son lien (facultatif)</span><input class="champ" type="text" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="https://…" bind:value={lien} /></label>
  {#if refuse}<p class="erreur" role="alert">Cette adresse n’est pas permise.</p>{/if}
  <label><span class="rubrique">Échéance (facultative)</span><input class="champ" type="date" bind:value={echeance} /></label>
  <label><span class="rubrique">Note (facultative)</span><textarea class="champ" rows="2" maxlength="500" bind:value={note}></textarea></label>
</Feuille>
