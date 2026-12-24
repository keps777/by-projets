<script lang="ts">
  import { untrack } from 'svelte';
  import { nouvelId } from '@core/ids.ts';
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import type { Moment } from '../modele.ts';
  import { ecrireMoment, retirerMoment } from '../magasin.ts';

  let { moment, onfermer }: { moment: Moment | 'nouveau' | null; onfermer: () => void } = $props();
  let titre = $state(''), jour = $state(''), detail = $state(''), vecu = $state(false), appris = $state(''), sur = $state(false);
  const existant = $derived(moment && moment !== 'nouveau' ? moment : null);
  $effect(() => {
    if (!moment) return;
    untrack(() => {
      titre = existant?.titre ?? ''; jour = existant?.jour ?? ''; detail = existant?.detail ?? '';
      vecu = existant?.vecu ?? false; appris = existant?.appris ?? ''; sur = false;
    });
  });
  const futur = $derived(!!jour && jour > aujourdhui());
  /** Une date passée se propose comme vécue, sur un moment neuf. */
  function choisir() { if (!existant) vecu = !!jour && jour < aujourdhui(); }
  function garder(e: Event) {
    e.preventDefault();
    if (!titre.trim()) return;
    const fait = vecu && !futur;
    ecrireMoment({
      id: existant?.id ?? nouvelId(), titre: titre.trim(), jour: jour || (fait ? aujourdhui() : undefined),
      detail: detail.trim(), vecu: fait, appris: appris.trim(), cree: existant?.cree ?? aujourdhui()
    });
    onfermer();
  }
  function effacer() {
    if (!sur) { sur = true; return; }
    if (existant) retirerMoment(existant.id);
    onfermer();
  }
</script>

<Volet ouvert={!!moment} {onfermer} label="Un moment">
  <form class="form" onsubmit={garder}>
    <h2>{existant ? 'Ce moment' : 'Un moment ensemble'}</h2>
    <label>Ce qu’on fait<input class="champ" bind:value={titre} maxlength="60" autocomplete="off" /></label>
    <label>Quel jour (facultatif)<input class="champ" type="date" bind:value={jour} onchange={choisir} /></label>
    <label>Précision (facultatif)<input class="champ" bind:value={detail} maxlength="80" autocomplete="off" /></label>
    {#if !futur}<label class="case"><input type="checkbox" bind:checked={vecu} />Déjà vécu</label>{/if}
    {#if vecu && !futur}<label>Ce que j’ai appris<textarea class="champ" rows="3" bind:value={appris} maxlength="2000"></textarea></label>{/if}
    <button type="submit" class="valider" disabled={!titre.trim()}>{existant ? 'Enregistrer' : 'Ajouter'}</button>
    {#if existant}<button type="button" class="lien" onclick={effacer}>{sur ? 'Toucher encore pour supprimer' : 'Supprimer'}</button>{/if}
  </form>
</Volet>
