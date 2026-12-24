<script lang="ts">
  import { untrack } from 'svelte';
  import Feuille from '../portails/Feuille.svelte';
  import { adresseSure } from '../portails/adresses.ts';
  import { enregistrerTravail, supprimerTravail } from '../portails/depot.ts';
  import type { Travail } from '../portails/ouvrage.ts';

  let { travail, onfermer, onajoute }: { travail: Travail | null; onfermer: () => void; onajoute: (id: string) => void } = $props();
  const depart = untrack(() => travail);
  let nom = $state(depart?.nom ?? '');
  let lien = $state(depart?.lien ?? '');
  let note = $state(depart?.note ?? '');
  const refuse = $derived(!!lien.trim() && !adresseSure(lien));

  function enregistrer() {
    const id = enregistrerTravail({ id: depart?.id, nom, lien, note });
    if (id && !depart) onajoute(id);
    onfermer();
  }
</script>

<Feuille titre={depart ? 'Corriger le travail' : 'Nouveau travail'} valide={!!nom.trim() && !refuse} onvalider={enregistrer} {onfermer}
  quoi="ce travail" onsupprimer={depart ? () => { supprimerTravail(depart.id); onfermer(); } : undefined}>
  <label><span class="rubrique">Nom</span><input class="champ" type="text" maxlength="80" bind:value={nom} /></label>
  <label><span class="rubrique">Son lien (facultatif)</span><input class="champ" type="text" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="https://…" bind:value={lien} /></label>
  {#if refuse}<p class="erreur" role="alert">Cette adresse n’est pas permise.</p>{/if}
  <label><span class="rubrique">Où j’en étais (facultatif)</span><textarea class="champ" rows="3" maxlength="500" bind:value={note}></textarea></label>
</Feuille>
