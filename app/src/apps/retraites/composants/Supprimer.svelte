<script lang="ts">
  // Supprimer en deux touches : la première arme le bouton, la seconde agit (spec §39.5).
  import { onDestroy } from 'svelte';

  let { texte = 'Supprimer', confirmer = 'Toucher encore pour supprimer', nom = undefined, onconfirme }: {
    texte?: string; confirmer?: string; /** Nom lu à voix haute, quand le texte est un signe. */ nom?: string; onconfirme: () => void;
  } = $props();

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

<button type="button" class="suppr" class:arme aria-label={arme ? undefined : nom} onclick={toucher}>{arme ? confirmer : texte}</button>

<style>
  .suppr { flex: none; min-width: 44px; min-height: 44px; padding: 0 6px; background: none; border: 0; font-size: 15px; color: var(--gris); }
  .arme { color: var(--rouge); font-weight: 700; }
</style>
