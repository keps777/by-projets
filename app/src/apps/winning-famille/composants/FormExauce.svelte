<script lang="ts">
  // Une prière exaucée : ce que Dieu a fait, pour qui, depuis quand je priais.
  import { untrack } from 'svelte';
  import { nouvelId } from '@core/ids.ts';
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import type { Exauce } from '../modele.ts';
  import { ecrireExauce, proches, retirerExauce } from '../magasin.ts';

  let { exauce, onfermer }: { exauce: Exauce | 'nouveau' | null; onfermer: () => void } = $props();
  let texte = $state(''), qui = $state(''), jour = $state(''), depuis = $state('');
  let sur = $state(false);
  const existant = $derived(exauce && exauce !== 'nouveau' ? exauce : null);
  $effect(() => {
    if (!exauce) return;
    untrack(() => { texte = existant?.texte ?? ''; qui = existant?.proche ?? ''; jour = existant?.jour ?? aujourdhui(); depuis = existant?.depuis ?? ''; sur = false; });
  });

  function garder(e: Event) {
    e.preventDefault();
    if (!texte.trim() || !jour) return;
    ecrireExauce({ id: existant?.id ?? nouvelId(), proche: qui, texte: texte.trim(), jour, depuis: depuis || undefined });
    onfermer();
  }
  function effacer() {
    if (!sur) { sur = true; return; }
    if (existant) retirerExauce(existant.id);
    onfermer();
  }
</script>

<Volet ouvert={!!exauce} {onfermer} label="Une prière exaucée">
  <form class="form" onsubmit={garder}>
    <h2>Dieu a répondu</h2>
    <label>Ce qu’il a fait<textarea class="champ" rows="3" bind:value={texte}></textarea></label>
    <label>Pour qui<select class="champ" bind:value={qui}><option value="">Les miens</option>{#each proches() as p (p.id)}<option value={p.id}>{p.nom}</option>{/each}</select></label>
    <label>Le jour<input class="champ" type="date" bind:value={jour} /></label>
    <label>Je priais depuis (facultatif)<input class="champ" type="date" bind:value={depuis} /></label>
    <button type="submit" class="valider" disabled={!texte.trim() || !jour}>Rendre grâce</button>
    {#if existant}<button type="button" class="lien gris" onclick={effacer}>{sur ? 'Toucher encore pour supprimer' : 'Supprimer'}</button>{/if}
  </form>
</Volet>
