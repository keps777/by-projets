<script lang="ts">
  // Noter un temps de prière déjà fait, sans chrono.
  import { untrack } from 'svelte';
  import { ajouterJours } from '@core/dates.ts';
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { noterTemps } from '../magasin.svelte.ts';
  import { duree } from '../logique.ts';
  import { jourEnLettres, ui } from '../etat.svelte.ts';

  let h = $state(''), m = $state('');
  let jour = $state(aujourdhui());
  const nombre = (t: string) => Number(t.replace(/\D/g, '')) || 0;
  const total = $derived(nombre(h) * 3600 + nombre(m) * 60);
  const hier = $derived(ajouterJours(aujourdhui(), -1));
  const valide = $derived(total > 0 && total <= 24 * 3600 && jour !== '' && jour <= aujourdhui());

  // À l'ouverture seulement : « aujourd'hui » suit l'horloge, qui ne doit pas vider les champs à chaque seconde.
  $effect(() => { if (ui.saisie) untrack(() => { h = ''; m = ''; jour = aujourdhui(); }); });

  function noter() {
    if (!valide || !noterTemps(jour, total)) return;
    ui.saisie = false;
    ui.note = total;
  }
</script>

<Volet ouvert={ui.saisie} onfermer={() => (ui.saisie = false)} label="Noter un temps déjà fait">
  <h2>Un temps déjà fait</h2>
  <div class="champs">
    <label>Heures<input class="champ" inputmode="numeric" placeholder="0" bind:value={h} /></label>
    <label>Minutes<input class="champ" inputmode="numeric" placeholder="0" bind:value={m} /></label>
  </div>
  <div class="jours">
    <button type="button" class="puce" aria-pressed={jour === aujourdhui()} onclick={() => (jour = aujourdhui())}>Aujourd’hui</button>
    <button type="button" class="puce" aria-pressed={jour === hier} onclick={() => (jour = hier)}>Hier</button>
    <input class="champ date" type="date" aria-label="Autre jour" max={aujourdhui()} bind:value={jour} />
  </div>
  {#if jour}<p class="discret">{jourEnLettres(jour)}</p>{/if}
  <button type="button" class="noir" disabled={!valide} onclick={noter}>{total > 0 ? `Noter ${duree(total)}` : 'Noter ce temps'}</button>
</Volet>

<style>
  h2 { margin: 0; font-size: 28px; }
  p { margin: 0; }
  .champs { display: flex; gap: 12px; }
  label { flex: 1; font-size: 13px; color: var(--gris); display: flex; flex-direction: column; gap: 4px; }
  .jours { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .date { flex: 1; min-width: 140px; width: auto; min-height: 44px; }
  .jours .puce { min-height: 44px; }
</style>
