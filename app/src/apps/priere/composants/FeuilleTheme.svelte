<script lang="ts">
  // Un nouveau thème de prière : son nom suffit.
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { nouveauTheme } from '../chrono.svelte.ts';

  let { ouvert, fermer, fait }: { ouvert: boolean; fermer: () => void; fait?: (cle: string) => void } = $props();
  let nom = $state('');
  $effect(() => { if (ouvert) untrack(() => (nom = '')); });

  function valider(e: Event) {
    e.preventDefault();
    const cle = nouveauTheme(nom);
    if (!cle) return;
    fermer();
    fait?.(cle);
  }
</script>

<Volet {ouvert} onfermer={fermer} label="Nouveau thème">
  <form onsubmit={valider}>
    <h2 class="serif-titre">Nouveau thème</h2>
    <input class="ligne-ecrite" aria-label="Nom du thème" placeholder="Intercession, Ma nation…" maxlength="40" enterkeyhint="done" bind:value={nom} />
    <button type="submit" class="noir" disabled={!nom.trim()}>Ajouter le thème</button>
  </form>
</Volet>

<style>
  form { display: flex; flex-direction: column; gap: 12px; }
  h2 { margin: 0; font-size: 30px; }
</style>
