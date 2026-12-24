<script lang="ts">
  // Ajouter ou modifier un frère ou une sœur (spec §35) : prénom, numéro, rythme, nouvelles notées.
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import Oter from './Oter.svelte';
  import { RYTHMES, RYTHME_DEFAUT, type Frere } from '../modele.ts';
  import { avecNouvelle, sansNouvelle } from '../logique.ts';
  import { numeroWhatsApp } from '../telephone.ts';
  import { long } from '../dates.ts';
  import { garderFrere, nouveau, oterFrere } from '../depot.ts';

  let { frere = null, auj, onfermer, ongarde }: { frere?: Frere | null; auj: string; onfermer: () => void; ongarde?: (id: string) => void } = $props();

  const depart = untrack(() => frere);
  let prenom = $state(depart?.prenom ?? ''), tel = $state(depart?.tel ?? ''), rythme = $state(depart?.rythme ?? RYTHME_DEFAUT);
  let nouvelles = $state<string[]>(depart?.nouvelles ?? []), date = $state('');

  const ajouterDate = () => { if (date && date <= auj && depart) { nouvelles = avecNouvelle({ ...depart, nouvelles }, date).nouvelles; date = ''; } };

  function garder(e: SubmitEvent): void {
    e.preventDefault();
    if (!prenom.trim()) return;
    let f: Frere = { id: depart?.id ?? nouveau(), prenom: prenom.trim(), tel: tel.trim(), rythme: Number(rythme), ajoute: depart?.ajoute ?? auj, nouvelles: [...nouvelles] };
    if (date && date <= auj) f = avecNouvelle(f, date);
    garderFrere(f);
    onfermer();
    ongarde?.(f.id);
  }
</script>

<Volet ouvert {onfermer} label={depart ? `Modifier ${depart.prenom}` : 'Ajouter un frère ou une sœur'}>
  <form class="forme" onsubmit={garder}>
    <h2>{depart ? depart.prenom : 'Un frère, une sœur'}</h2>
    <label>Prénom<input class="champ" bind:value={prenom} autocomplete="off" maxlength="40" /></label>
    <label>Numéro (facultatif)<input class="champ" type="tel" bind:value={tel} autocomplete="off" maxlength="24" placeholder="+1 514…" /></label>
    {#if tel.trim() && !numeroWhatsApp(tel)}<p class="aide">Ajoute l’indicatif du pays (+237, +33…) pour écrire sur WhatsApp.</p>{/if}
    <fieldset>
      <legend>Des nouvelles au moins toutes les</legend>
      <div class="choix">
        {#each RYTHMES as [jours, nom] (jours)}<button type="button" class="puce" aria-pressed={rythme === jours} onclick={() => (rythme = jours)}>{nom}</button>{/each}
      </div>
    </fieldset>
    <label>{depart ? 'Ajouter des nouvelles à une date' : 'Dernières nouvelles (facultatif)'}<input class="champ" type="date" bind:value={date} max={auj} /></label>
    {#if depart}
      {#if date}<button type="button" class="lien" onclick={ajouterDate}>Ajouter cette date</button>{/if}
      {#if nouvelles.length}
        <ul class="dates" aria-label="Nouvelles notées">
          {#each [...nouvelles].reverse().slice(0, 8) as j (j)}
            <li><span>{long(j, auj)}</span><button type="button" class="lien gris" aria-label={`Retirer les nouvelles du ${long(j, auj)}`} onclick={() => (nouvelles = sansNouvelle({ ...depart, nouvelles }, j).nouvelles)}>Retirer</button></li>
          {/each}
        </ul>
      {/if}
    {/if}
    <button type="submit" class="epaisse inverse valider" disabled={!prenom.trim()}>{depart ? 'Enregistrer' : 'Ajouter'}</button>
    {#if depart}<Oter label="Retirer du feu" onoter={() => { oterFrere(depart.id); onfermer(); }} />{/if}
  </form>
</Volet>
