<script lang="ts">
  // Retirer un thème, en deux appuis. Ses bulletins restent.
  import { supprimerTheme } from '../chrono.svelte.ts';

  let { cle, nom, court = false }: { cle: string; nom: string; court?: boolean } = $props();
  let sur = $state(false);
</script>

<button type="button" class="lien gris" aria-label={sur ? `Confirmer : supprimer le thème ${nom}` : `Supprimer le thème ${nom}`}
  onclick={() => { if (sur) supprimerTheme(cle); else sur = true; }} onblur={() => (sur = false)}>
  {sur ? 'Toucher encore pour supprimer' : court ? 'Supprimer' : 'Supprimer ce thème'}
</button>

<style>
  button { min-height: 44px; font-size: 14px; }
</style>
