<script lang="ts">
  // Masquer les prénoms d'un geste, quand quelqu'un peut voir l'écran.
  import { ecran } from '../etat.svelte.ts';
  import Icone from './Icone.svelte';
</script>

<button type="button" class="verrou" aria-pressed={ecran.masque} aria-label={ecran.masque ? 'Afficher les prénoms' : 'Masquer les prénoms'} onclick={() => ecran.basculerMasque()}>
  <Icone nom={ecran.masque ? 'oeil-barre' : 'oeil'} taille={20} />
</button>

<style>
  .verrou { position: absolute; top: calc(var(--haut-sûr) + 12px); right: 66px; z-index: 4; width: 44px; height: 44px; border-radius: 22px; border: 1px solid var(--trait); background: var(--papier); color: var(--encre); display: flex; align-items: center; justify-content: center; cursor: pointer; }
  .verrou[aria-pressed='true'] { background: var(--encre); color: var(--papier); }
</style>
