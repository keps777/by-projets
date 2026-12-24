<script lang="ts">
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import type { Geste } from '../modele.ts';
  import { ecrireGeste, poserGeste, retirerGeste } from '../magasin.ts';

  let { geste, onfermer }: { geste: Geste | 'nouveau' | null; onfermer: () => void } = $props();
  let texte = $state(''), jour = $state(''), sur = $state(false);
  const existant = $derived(geste && geste !== 'nouveau' ? geste : null);
  $effect(() => {
    if (!geste) return;
    untrack(() => { texte = existant?.texte ?? ''; jour = existant?.jour ?? aujourdhui(); sur = false; });
  });
  const juste = $derived(!!texte.trim() && !!jour && jour <= aujourdhui());
  function garder(e: Event) {
    e.preventDefault();
    if (!juste) return;
    if (existant) ecrireGeste({ id: existant.id, texte: texte.trim(), jour });
    else poserGeste(texte, jour);
    onfermer();
  }
  function effacer() {
    if (!sur) { sur = true; return; }
    if (existant) retirerGeste(existant.id);
    onfermer();
  }
</script>

<Volet ouvert={!!geste} {onfermer} label="Un geste">
  <form class="form" onsubmit={garder}>
    <h2>{existant ? 'Ce geste' : 'Un geste que j’ai fait'}</h2>
    <label>Ce que j’ai fait<textarea class="champ" rows="3" bind:value={texte} maxlength="300"></textarea></label>
    <label>Quel jour<input class="champ" type="date" bind:value={jour} max={aujourdhui()} /></label>
    <button type="submit" class="valider" disabled={!juste}>{existant ? 'Enregistrer' : 'Poser la pierre'}</button>
    {#if existant}<button type="button" class="lien" onclick={effacer}>{sur ? 'Toucher encore pour supprimer' : 'Supprimer'}</button>{/if}
  </form>
</Volet>
