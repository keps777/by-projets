<script lang="ts">
  // Coque commune des applications de la suite : le signet, un grand titre, le contenu qui défile,
  // un seul bouton noir en bas, des onglets facultatifs (spec §20).
  import type { Snippet } from 'svelte';
  import '@fontsource-variable/newsreader/opsz.css';
  import './signet.css';
  import './relief.css';
  import { routeur } from '../../routeur.svelte.ts';
  import { theme } from '../../ui/theme.svelte.ts';

  interface Action { label: string; onclick: () => void; desactive?: boolean }
  interface Onglet { href: string; label: string; actif: boolean }

  let { titre, titreCache = false, surtitre = '', retour = null, action = null, secondaire = null, onglets = [], ruban = true, rubanDefile = false, relief = false, children }: {
    titre: string; /** Titre gardé pour les lecteurs d'écran, sans l'afficher. */ titreCache?: boolean; surtitre?: string;
    /** Chemin de repli du bouton retour (absent sur l'accueil d'une application). */
    retour?: string | null;
    action?: Action | null; secondaire?: Action | null; onglets?: Onglet[]; ruban?: boolean; /** Le signet part avec la page (écran long : il ne couvre pas les chiffres). */ rubanDefile?: boolean; /** Cartes et boutons épais (relief.css). */ relief?: boolean; children: Snippet;
  } = $props();

  let racine = $state<HTMLElement>();
  // La couleur du papier déborde sous la barre d'état et au rebond du défilement.
  $effect(() => {
    void theme.mode;
    if (!racine) return;
    const papier = getComputedStyle(racine).getPropertyValue('--papier').trim();
    document.body.style.background = papier;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', papier);
    return () => { document.body.style.background = ''; };
  });
</script>

<div class="signet coque" class:relief bind:this={racine}>
  {#if ruban && !rubanDefile}<span class="ruban" aria-hidden="true"></span>{/if}
  <div class="defile" class:porte={rubanDefile}>
    {#if ruban && rubanDefile}<span class="ruban" aria-hidden="true"></span>{/if}
    <header>
      {#if retour}<button type="button" class="retour" onclick={() => routeur.retour(retour ?? '/')} aria-label="Retour">←</button>{/if}
      {#if surtitre}<p class="rubrique">{surtitre}</p>{/if}
      <h1 class:cache={titreCache}>{titre}</h1>
    </header>
    <main>{@render children()}</main>
  </div>
  {#if action || secondaire || onglets.length}
    <footer>
      {#if secondaire}<button type="button" class="second" disabled={secondaire.desactive} onclick={secondaire.onclick}>{secondaire.label}</button>{/if}
      {#if action}<button type="button" class="noir" disabled={action.desactive} onclick={action.onclick}>{action.label}</button>{/if}
      {#if onglets.length}
        <nav aria-label="Sections">
          {#each onglets as o (o.href)}<a href={o.href} aria-current={o.actif ? 'page' : undefined}>{o.label}</a>{/each}
        </nav>
      {/if}
    </footer>
  {/if}
</div>

<style>
  .coque { height: 100dvh; display: flex; flex-direction: column; position: relative; }
  .ruban { position: absolute; top: 0; right: 30px; width: 22px; height: calc(var(--haut-sûr) + 64px); background: var(--rouge); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 13px), 0 100%); z-index: 3; pointer-events: none; }
  .defile { flex: 1; min-height: 0; overflow-y: auto; padding: calc(var(--haut-sûr) + 14px) 24px 24px; }
  .porte { position: relative; }
  header { padding-right: 46px; margin-bottom: 20px; }
  .retour { display: block; min-width: 44px; min-height: 44px; margin: -6px 0 4px -12px; background: none; border: 0; font-size: 24px; color: var(--encre); }
  h1 { font-size: 40px; line-height: 1.04; overflow-wrap: anywhere; }
  header .rubrique { margin-bottom: 6px; }
  header:has(> h1.cache) { min-height: 58px; margin-bottom: 8px; }
  h1.cache { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  footer { flex: none; display: flex; flex-direction: column; gap: 6px; padding: 8px 20px calc(var(--bas-sûr) + 10px); }
  .noir, .second { width: 100%; min-height: 54px; border-radius: 16px; font-size: 16px; font-weight: 600; border: 1px solid var(--encre); }
  .noir { background: var(--encre); color: var(--papier); }
  .second { background: none; color: var(--encre); }
  .noir:disabled, .second:disabled { opacity: 0.35; cursor: default; }
  nav { display: flex; border-top: 1px solid var(--trait); margin: 4px -20px 0; padding: 4px 8px 0; }
  nav a { flex: 1; min-height: 44px; display: flex; align-items: center; justify-content: center; font-size: 13px; color: var(--gris); }
  nav a[aria-current='page'] { color: var(--encre); font-weight: 700; }
</style>
