<script lang="ts">
  // Créer ou modifier une rencontre (spec §35).
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import Oter from './Oter.svelte';
  import type { Rencontre } from '../modele.ts';
  import { long } from '../dates.ts';
  import { garderRencontre, nouveau, oter } from '../depot.ts';

  let { rencontre = null, auj, onfermer }: { rencontre?: Rencontre | null; auj: string; onfermer: () => void } = $props();

  const depart = untrack(() => rencontre);
  let titre = $state(depart?.titre ?? ''), jour = $state(depart?.jour ?? untrack(() => auj)), heure = $state(depart?.heure ?? '');
  let lieu = $state(depart?.lieu ?? ''), hebdo = $state(depart?.hebdo ?? true), sauf = $state<string[]>(depart?.sauf ?? []);

  function garder(e: SubmitEvent): void {
    e.preventDefault();
    if (!titre.trim() || !jour) return;
    garderRencontre({ id: depart?.id ?? nouveau(), titre: titre.trim(), jour, heure, lieu: lieu.trim(), hebdo, sauf: [...sauf], reponses: { ...(depart?.reponses ?? {}) } });
    onfermer();
  }
</script>

<Volet ouvert {onfermer} label={depart ? 'Modifier la rencontre' : 'Nouvelle rencontre'}>
  <form class="forme" onsubmit={garder}>
    <h2>{depart ? 'La rencontre' : 'Nouvelle rencontre'}</h2>
    <label>Nom<input class="champ" bind:value={titre} autocomplete="off" maxlength="60" placeholder="Cellule, culte, prière…" /></label>
    <div class="deux">
      <label>{hebdo ? 'Première date' : 'Date'}<input class="champ" type="date" bind:value={jour} /></label>
      <label>Heure<input class="champ" type="time" bind:value={heure} /></label>
    </div>
    <label>Lieu<input class="champ" bind:value={lieu} autocomplete="off" maxlength="60" /></label>
    <label class="coche"><input type="checkbox" bind:checked={hebdo} />Chaque semaine</label>
    {#if hebdo && sauf.length}
      <ul class="dates" aria-label="Dates retirées">
        {#each sauf as j (j)}
          <li><span>Pas le {long(j, auj).toLowerCase()}</span><button type="button" class="lien gris" onclick={() => (sauf = sauf.filter((x) => x !== j))}>Rétablir</button></li>
        {/each}
      </ul>
    {/if}
    <button type="submit" class="epaisse inverse valider" disabled={!titre.trim() || !jour}>{depart ? 'Enregistrer' : 'Ajouter'}</button>
    {#if depart}<Oter label="Supprimer la rencontre" onoter={() => { oter('rencontres', depart.id); onfermer(); }} />{/if}
  </form>
</Volet>
