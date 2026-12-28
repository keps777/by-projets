<script lang="ts">
  // Créer, renommer, déplacer, masquer ou supprimer un thème (spec §49).
  import { untrack } from 'svelte';
  import Volet from '../../ui/Volet.svelte';
  import Supprimer from '../../apps/portails/Supprimer.svelte';
  import { deplacerTheme, enregistrerTheme, masquerTheme, supprimerTheme } from './depot.ts';
  import type { Theme } from './logique.ts';

  let { theme = null, nombre = 0, place = '', onfermer }: { theme?: Theme | null; nombre?: number; place?: string; onfermer: () => void } = $props();
  const depart = untrack(() => theme);
  let nom = $state(depart?.nom ?? '');
</script>

<Volet ouvert {onfermer} label={depart ? 'Modifier le thème' : 'Nouveau thème'}>
  <form onsubmit={(e) => { e.preventDefault(); if (enregistrerTheme({ id: depart?.id, nom })) onfermer(); }}>
    <h2 class="titre">{depart ? 'Modifier le thème' : 'Nouveau thème'}</h2>
    <label><span class="etiquette">Nom du thème</span><input type="text" maxlength="30" bind:value={nom} /></label>
    <button type="submit" class="principal" disabled={!nom.trim()}>Enregistrer</button>
  </form>
  {#if depart}
    {#if place}<p class="muted petit">Thème {place}</p>{/if}
    <div class="deux">
      <button type="button" class="second" onclick={() => deplacerTheme(depart.id, -1)}>↑ Monter</button>
      <button type="button" class="second" onclick={() => deplacerTheme(depart.id, 1)}>↓ Descendre</button>
    </div>
    <button type="button" class="second" onclick={() => { masquerTheme(depart.id, !depart.masque); onfermer(); }}>{depart.masque ? 'Afficher de nouveau' : 'Masquer le thème'}</button>
    <Supprimer quoi={nombre ? `le thème et ses ${nombre} applis` : 'le thème'} onsupprimer={() => { supprimerTheme(depart.id); onfermer(); }} />
  {/if}
</Volet>
