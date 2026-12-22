<script lang="ts">
  // La coque commune, avec le pied de l'application : « Lire le message » (bulle) à côté du bouton noir.
  import type { ComponentProps } from 'svelte';
  import Coque from '../commun/Coque.svelte';

  let { lire = null, sansTitre = false, children, ...coque }: Omit<ComponentProps<typeof Coque>, 'secondaire'> & {
    lire?: { onclick: () => void; desactive?: boolean } | null;
    /** Le titre reste lu par les lecteurs d'écran, mais ne prend pas de place. */
    sansTitre?: boolean;
  } = $props();
</script>

<div class="cr" class:sans-titre={sansTitre}>
  <Coque {...coque} secondaire={lire ? { label: 'Lire le message', ...lire } : null} {children} />
</div>

<style>
  .cr { display: contents; }
  .cr :global(footer) { flex-direction: row; flex-wrap: wrap; column-gap: 10px; }
  .cr :global(footer .second) { flex: none; width: 56px; font-size: 0; border-color: var(--trait); background: var(--carte-papier); display: inline-flex; align-items: center; justify-content: center; }
  .cr :global(footer .second::before) {
    content: ''; width: 25px; height: 25px; background: var(--encre);
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 5h16v11H9l-5 4zM8 9h8M8 12h5'/%3E%3C/svg%3E") center / contain no-repeat;
  }
  .cr :global(footer .noir) { flex: 1; width: auto; min-width: 0; }
  .cr :global(footer nav) { flex-basis: calc(100% + 40px); }
  .cr.sans-titre :global(header h1) { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .cr.sans-titre :global(header) { margin-bottom: 12px; min-height: 0; }
</style>
