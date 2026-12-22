<script lang="ts">
  // Ajouter, corriger, cocher ou retirer un pas du chemin.
  import { untrack } from 'svelte';
  import { nouvelId } from '@core/ids.ts';
  import Volet from '../../../ui/Volet.svelte';
  import { GESTES, type Genre, type Pas } from '../modele.ts';
  import { chemin, ecrireChemin, fairePas } from '../magasin.ts';

  let { proche, pas, onfermer }: { proche: string; pas: Pas | 'nouveau' | null; onfermer: () => void } = $props();
  let titre = $state(''), detail = $state(''), genre = $state<Genre>('appel'), fait = $state(false);
  const existant = $derived(pas && pas !== 'nouveau' ? pas : null);
  $effect(() => {
    if (!pas) return;
    untrack(() => { titre = existant?.titre ?? ''; detail = existant?.detail ?? ''; genre = existant?.genre ?? 'appel'; fait = !!existant?.fait; });
  });

  function garder(e: Event) {
    e.preventDefault();
    const c = chemin(proche);
    if (!c || !titre.trim()) return;
    const champs = { titre: titre.trim(), detail: detail.trim(), genre };
    if (!existant) ecrireChemin({ ...c, pas: [...c.pas, { id: nouvelId(), ...champs }] });
    else {
      const neuf = { ...existant, ...champs, fait: fait ? existant.fait : undefined };
      ecrireChemin({ ...c, pas: c.pas.map((x) => (x.id === existant.id ? neuf : x)) });
      if (fait && !existant.fait) fairePas(proche, neuf);
    }
    onfermer();
  }
  function retirer() {
    const c = chemin(proche);
    if (c && existant) ecrireChemin({ ...c, pas: c.pas.filter((x) => x.id !== existant.id) });
    onfermer();
  }
</script>

<Volet ouvert={!!pas} {onfermer} label="Un pas">
  <form class="form" onsubmit={garder}>
    <h2>{existant ? 'Ce pas' : 'Un nouveau pas'}</h2>
    <label>Le pas<input class="champ" bind:value={titre} autocomplete="off" /></label>
    <label>Précision (facultatif)<input class="champ" bind:value={detail} autocomplete="off" /></label>
    <div class="puces" role="group" aria-label="Genre de geste">
      {#each GESTES as g (g.id)}<button type="button" class="puce" aria-pressed={genre === g.id} onclick={() => (genre = g.id)}>{g.nom}</button>{/each}
    </div>
    {#if existant}<label class="case"><input type="checkbox" bind:checked={fait} />C’est fait</label>{/if}
    <button type="submit" class="valider" disabled={!titre.trim()}>Enregistrer</button>
    {#if existant}<button type="button" class="lien gris" onclick={retirer}>Retirer ce pas</button>{/if}
  </form>
</Volet>
