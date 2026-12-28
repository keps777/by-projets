<script lang="ts">
  // Supprimer en deux touches : la première arme le bouton, la seconde agit ; il se désarme après 4 s.
  import { onDestroy } from 'svelte';

  let { texte, confirmer, onconfirme }: { texte: string; confirmer: string; onconfirme: () => void } = $props();

  let arme = $state(false);
  let t: ReturnType<typeof setTimeout> | undefined;
  onDestroy(() => clearTimeout(t));

  function toucher() {
    clearTimeout(t);
    if (arme) { arme = false; onconfirme(); return; }
    arme = true;
    t = setTimeout(() => (arme = false), 4000);
  }
</script>

<button type="button" class="suppr" class:arme onclick={toucher}>{arme ? confirmer : texte}</button>

<style>
  .suppr { display: block; margin: 0 auto; min-height: 44px; padding: 0 10px; background: none; border: 0; font-size: 15px; color: var(--gris); }
  .arme { color: var(--rouge); font-weight: 700; }
</style>
