<script lang="ts">
  // En-tête des écrans intérieurs : « ‹ Retour » écrit, puis le titre (remplace celui de la coque).
  import type { Snippet } from 'svelte';
  import { routeur } from '../../routeur.svelte.ts';

  let { retour, repli, titre = '', surtitre = '', droite, sous, apres }: {
    retour: string; repli: string; titre?: string; surtitre?: string;
    droite?: Snippet; sous?: Snippet; /** À droite du titre. */ apres?: Snippet;
  } = $props();
</script>

<div class="rdqd-propre entete">
  <div class="haut">
    <button type="button" aria-label="Retour" onclick={() => routeur.retour(repli)}><span aria-hidden="true">‹</span> {retour}</button>
    {@render droite?.()}
  </div>
  {@render sous?.()}
  {#if surtitre}<p class="rubrique sur">{surtitre}</p>{/if}
  {#if titre}<div class="ligne"><h1>{titre}</h1>{@render apres?.()}</div>{/if}
</div>

<style>
  .entete { margin-bottom: 20px; }
  .haut { display: flex; align-items: center; justify-content: space-between; min-height: 44px; padding-right: 46px; margin-top: -4px; }
  .haut button { min-height: 44px; min-width: 44px; padding: 0; background: none; border: 0; font-size: 15px; color: var(--gris); text-align: left; }
  .sur { margin-top: 14px; }
  .ligne { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 8px; }
  .sur + .ligne { margin-top: 6px; }
  h1 { font-size: 38px; line-height: 1.06; min-width: 0; overflow-wrap: anywhere; }
</style>
