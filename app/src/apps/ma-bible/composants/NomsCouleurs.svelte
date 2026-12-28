<script lang="ts">
  // Donner un nom à ses couleurs (aucun nom proposé).
  import Volet from '../../../ui/Volet.svelte';
  import { COULEURS, nomDeBase, nommerCouleur, nomsCouleurs } from '../surlignages.ts';

  let { ouvert, onfermer }: { ouvert: boolean; onfermer: () => void } = $props();
  const noms = $derived(nomsCouleurs());
</script>

<Volet {ouvert} {onfermer} label="Mes couleurs">
  <h2>Mes couleurs</h2>
  <p class="discret">Donne à chacune le sens que tu veux.</p>
  {#each COULEURS as c (c.id)}
    <label class="ligne"><i style:background={c.hex}></i>
      <input class="champ" aria-label={`Nom de la couleur ${c.id}`} placeholder={nomDeBase(c.id)} value={noms[c.id] ?? ''} maxlength="40" onchange={(e) => nommerCouleur(c.id, e.currentTarget.value)} />
    </label>
  {/each}
  <button type="button" class="choix fort" onclick={onfermer}>Terminé</button>
</Volet>

<style>
  .ligne { display: flex; align-items: center; gap: 12px; }
  i { flex: none; width: 34px; height: 34px; border-radius: 17px; }
</style>
