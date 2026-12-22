<script lang="ts">
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import type { Pret } from '../depot.ts';

  let { ouvert, onfermer, onpret }: { ouvert: boolean; onfermer: () => void; onpret: (p: Pret) => void } = $props();
  let qui = $state(''), retour = $state('');
  function preter() {
    if (!qui.trim()) return;
    onpret({ a: qui.trim(), le: aujourdhui(), retour: retour || null });
    qui = ''; retour = '';
    onfermer();
  }
</script>

<Volet {ouvert} {onfermer} label="Prêter ce livre">
  <h2>Prêter</h2>
  <div class="champs">
    <label>À qui <input class="champ" bind:value={qui} placeholder="Prénom" /></label>
    <label>Retour souhaité <input class="champ" type="date" bind:value={retour} min={aujourdhui()} /></label>
  </div>
  <button type="button" class="l-valider" disabled={!qui.trim()} onclick={preter}>C’est prêté</button>
</Volet>
