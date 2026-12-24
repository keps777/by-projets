<script lang="ts">
  import { untrack } from 'svelte';
  import Feuille from '../portails/Feuille.svelte';
  import { adresseSure } from '../portails/adresses.ts';
  import { enregistrerReunion, supprimerReunion } from '../portails/depot.ts';
  import { enChamp, enMinutes, type Reunion } from '../portails/ouvrage.ts';

  let { reunion, jour: aujourdhui, onfermer }: { reunion: Reunion | null; jour: string; onfermer: () => void } = $props();
  const depart = untrack(() => reunion);
  let nom = $state(depart?.nom ?? '');
  let jour = $state(untrack(() => depart?.jour ?? aujourdhui));
  let heure = $state(depart ? enChamp(depart.heure) : '');
  let lien = $state(depart?.lien ?? '');
  const refuse = $derived(!!lien.trim() && !adresseSure(lien));
  const minutes = $derived(enMinutes(heure));

  function enregistrer() {
    enregistrerReunion({ id: depart?.id, nom, jour, heure: minutes!, lien });
    onfermer();
  }
</script>

<Feuille titre={depart ? 'Corriger la réunion' : 'Nouvelle réunion'} valide={!!nom.trim() && !!jour && minutes !== null && !refuse} onvalider={enregistrer} {onfermer}
  quoi="cette réunion" onsupprimer={depart ? () => { supprimerReunion(depart.id); onfermer(); } : undefined}>
  <label><span class="rubrique">Nom</span><input class="champ" type="text" maxlength="80" bind:value={nom} /></label>
  <div class="deux">
    <label><span class="rubrique">Jour</span><input class="champ" type="date" bind:value={jour} /></label>
    <label><span class="rubrique">Heure</span><input class="champ" type="time" bind:value={heure} /></label>
  </div>
  <label><span class="rubrique">Lien de la réunion (facultatif)</span><input class="champ" type="text" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="https://…" bind:value={lien} /></label>
  {#if refuse}<p class="erreur" role="alert">Cette adresse n’est pas permise.</p>{/if}
</Feuille>
