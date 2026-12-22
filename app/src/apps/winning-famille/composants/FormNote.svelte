<script lang="ts">
  // Corriger ou effacer une note du cahier.
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { MOTS, type Entree, type Mot } from '../modele.ts';
  import { ecrireEntree, retirerEntree } from '../magasin.ts';

  let { entree, onfermer }: { entree: Entree | null; onfermer: () => void } = $props();
  let texte = $state(''), jour = $state(''), mot = $state<Mot | undefined>();
  let sur = $state(false);
  $effect(() => {
    if (!entree) return;
    untrack(() => { texte = entree.texte; jour = entree.jour; mot = entree.mot; sur = false; });
  });

  function garder(e: Event) {
    e.preventDefault();
    if (entree && texte.trim() && jour) ecrireEntree({ ...entree, texte: texte.trim(), jour, mot });
    onfermer();
  }
  function effacer() {
    if (!sur) { sur = true; return; }
    if (entree) retirerEntree(entree.id);
    onfermer();
  }
</script>

<Volet ouvert={!!entree} {onfermer} label="La note">
  <form class="form" onsubmit={garder}>
    <h2>La note</h2>
    <label>Ce que je garde<textarea class="champ" rows="5" bind:value={texte}></textarea></label>
    <div class="puces" role="group" aria-label="Mot-clé">
      {#each MOTS as m (m.id)}<button type="button" class="puce" aria-pressed={mot === m.id} onclick={() => (mot = mot === m.id ? undefined : m.id)}>{m.nom}</button>{/each}
    </div>
    <label>Quel jour<input class="champ" type="date" bind:value={jour} /></label>
    <button type="submit" class="valider" disabled={!texte.trim() || !jour}>Enregistrer</button>
    <button type="button" class="lien gris" onclick={effacer}>{sur ? 'Toucher encore pour supprimer' : 'Supprimer'}</button>
  </form>
</Volet>
