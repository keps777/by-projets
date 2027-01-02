<script lang="ts">
  import { untrack } from 'svelte';
  import { nouvelId } from '@core/ids.ts';
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import type { Date_ } from '../modele.ts';
  import { ecrireDate, retirerDate } from '../magasin.ts';

  let { date, onfermer, idees = ['Son anniversaire', 'Notre rencontre', 'Un jour important'] }: {
    date: Date_ | 'nouveau' | null; onfermer: () => void;
    /** Des titres à prendre ; tous reviennent chaque année, sauf « Un jour important ». */ idees?: string[];
  } = $props();
  let titre = $state(''), jour = $state(''), annuel = $state(false), geste = $state(''), sur = $state(false);
  const existant = $derived(date && date !== 'nouveau' ? date : null);
  $effect(() => {
    if (!date) return;
    untrack(() => { titre = existant?.titre ?? ''; jour = existant?.jour ?? ''; annuel = existant?.annuel ?? false; geste = existant?.geste ?? ''; sur = false; });
  });
  function proposer(nom: string) { titre = nom; annuel = nom !== 'Un jour important'; }
  /** Une date déjà passée, sur une date neuve : elle revient sans doute chaque année. */
  function choisir() { if (!existant && jour && jour < aujourdhui()) annuel = true; }
  function garder(e: Event) {
    e.preventDefault();
    if (!titre.trim() || !jour) return;
    ecrireDate({ id: existant?.id ?? nouvelId(), titre: titre.trim(), jour, annuel, geste: geste.trim() });
    onfermer();
  }
  function effacer() {
    if (!sur) { sur = true; return; }
    if (existant) retirerDate(existant.id);
    onfermer();
  }
</script>

<Volet ouvert={!!date} {onfermer} label="Une date à retenir">
  <form class="form" onsubmit={garder}>
    <h2>{existant ? 'Cette date' : 'Une date à retenir'}</h2>
    {#if !existant}
      <div class="puces">{#each idees as n (n)}<button type="button" class="puce" aria-pressed={titre === n} onclick={() => proposer(n)}>{n}</button>{/each}</div>
    {/if}
    <label>Quoi<input class="champ" bind:value={titre} maxlength="80" autocomplete="off" /></label>
    <label>Quel jour<input class="champ" type="date" bind:value={jour} onchange={choisir} /></label>
    <label class="case"><input type="checkbox" bind:checked={annuel} />Revient chaque année</label>
    <label>Ce que je compte faire (facultatif)<input class="champ" bind:value={geste} maxlength="120" autocomplete="off" /></label>
    <button type="submit" class="valider" disabled={!titre.trim() || !jour}>Enregistrer</button>
    {#if existant}<button type="button" class="lien" onclick={effacer}>{sur ? 'Toucher encore pour supprimer' : 'Supprimer'}</button>{/if}
  </form>
</Volet>
