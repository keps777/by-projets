<script lang="ts">
  // Supprimer en deux touches : la première arme le bouton, la seconde agit.
  import { onDestroy } from 'svelte';
  let { texte = 'Supprimer', confirmer = 'Toucher encore pour supprimer', onconfirme }: { texte?: string; confirmer?: string; onconfirme: () => void } = $props();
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
  .suppr { flex: none; min-height: 44px; padding: 0; background: none; border: 0; font-size: 15px; color: var(--gris); }
  .arme { color: var(--rouge); font-weight: 700; }
</style>
