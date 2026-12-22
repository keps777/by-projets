<script lang="ts">
  // Un écran sans grand titre (séance, grâce, jour difficile) : le ruban, un retour discret, des boutons côte à côte.
  import type { Snippet } from 'svelte';
  import '@fontsource-variable/newsreader/opsz.css';
  import '../../commun/signet.css';
  import { theme } from '../../../ui/theme.svelte.ts';

  let { fermer, libelle = 'Fermer', droite, haut, pied, children }: { fermer?: () => void; libelle?: string; droite?: Snippet; haut?: Snippet; pied?: Snippet; children: Snippet } = $props();

  let racine = $state<HTMLElement>();
  $effect(() => {
    void theme.mode;
    if (!racine) return;
    const papier = getComputedStyle(racine).getPropertyValue('--papier').trim();
    document.body.style.background = papier;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', papier);
    return () => { document.body.style.background = ''; };
  });
</script>

<div class="signet nu" bind:this={racine}>
  <span class="ruban" aria-hidden="true"></span>
  <header>
    <div class="barre">
      {#if fermer}<button type="button" class="retour" onclick={fermer}>‹ {libelle}</button>{:else}<span></span>{/if}
      {@render droite?.()}
    </div>
    {@render haut?.()}
  </header>
  <main>{@render children()}</main>
  {#if pied}<footer>{@render pied()}</footer>{/if}
</div>

<style>
  .nu { height: 100dvh; display: flex; flex-direction: column; position: relative; }
  .ruban { position: absolute; top: 0; right: 30px; width: 22px; height: calc(var(--haut-sûr) + 64px); background: var(--rouge); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 13px), 0 100%); z-index: 3; pointer-events: none; }
  header { flex: none; padding: calc(var(--haut-sûr) + 10px) 24px 0; }
  .barre { display: flex; justify-content: space-between; align-items: center; padding-right: 46px; min-height: 44px; }
  .retour { min-height: 44px; background: none; border: 0; padding: 0; color: var(--gris); font-size: 15px; }
  main { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; padding: 4px 24px 12px; }
  footer { flex: none; display: flex; flex-wrap: wrap; column-gap: 10px; row-gap: 4px; padding: 8px 22px calc(var(--bas-sûr) + 14px); }
  footer :global(.noir) { flex: 1; width: auto; }
  footer :global(.second) { flex: 0 0 auto; width: auto; min-width: 92px; padding: 0 18px; background: var(--carte-papier); border-color: var(--trait); }
</style>
