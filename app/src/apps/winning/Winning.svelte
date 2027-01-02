<script lang="ts">
  // « Winning - General » (spec §29) : l'application « Le Chemin » dans son cadre, avec les données du compte.
  import '@fontsource-variable/newsreader/opsz.css';
  import '../commun/signet.css';
  import { untrack } from 'svelte';
  import { magasin } from '../../data/magasin.svelte.ts';
  import { theme } from '../../ui/theme.svelte.ts';
  import { ouvrirContenu } from './contenu.ts';
  import { cleContenu, ecrire, lireCollection, lireDoc, signature, type Base, type Doc } from './depot.ts';
  import { habiller } from './habillage.ts';

  let base = $state.raw<Base | null>(null);
  let echec = $state(false);
  let cadre = $state<HTMLIFrameElement>();
  let ecoute: (() => void) | null = null;

  // La clé peut aussi être posée à la main sur l'appareil (essais).
  const cle = $derived(cleContenu() ?? localStorage.getItem('chemin:cle'));

  $effect(() => {
    if (!cle || untrack(() => base)) return;
    echec = false;
    ouvrirContenu(cle).then((b) => {
      (window as unknown as { __chemin: unknown }).__chemin = {
        habiller,
        signature,
        collection: (c: string) => JSON.stringify(lireCollection(b, c)),
        doc: (c: string) => { const d = lireDoc(b, c); return d ? JSON.stringify(d) : null; },
        ecrire: (c: string, j: string | null) => ecrire(b, c, j ? (JSON.parse(j) as Doc) : null),
        ecouter: (fn: () => void) => { ecoute = fn; }
      };
      base = b;
    }).catch(() => { echec = true; });
  });

  // La couleur du papier déborde sous la barre d'état.
  let plein = $state<HTMLElement>();
  $effect(() => {
    void theme.mode;
    if (!plein) return;
    const papier = getComputedStyle(plein).getPropertyValue('--papier').trim();
    document.body.style.background = papier;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', papier);
    return () => { document.body.style.background = ''; };
  });

  // Une écriture, ou des données arrivées par la synchronisation : le cadre relit.
  $effect(() => { void magasin.lignes.notes; queueMicrotask(() => ecoute?.()); });
  $effect(() => { void theme.mode; const d = cadre?.contentDocument; if (d?.body) habiller(d); });
  $effect(() => () => { ecoute = null; delete (window as unknown as { __chemin?: unknown }).__chemin; });
</script>

<div class="signet plein" bind:this={plein}>
  {#if base}
    <iframe bind:this={cadre} src="/chemin/cadre.html" title="Winning - General"></iframe>
  {:else}
    <div class="attente">
      <h1>Winning</h1>
      {#if echec}<p>Le contenu n’a pas pu être ouvert. Vérifie la connexion, puis rouvre l’application.</p>
      {:else if cle}<p>Ouverture…</p>
      {:else}<p>Connecte-toi à ton compte : le contenu s’ouvre après la première synchronisation.</p>{/if}
    </div>
  {/if}
</div>

<style>
  .plein { height: 100dvh; display: flex; flex-direction: column; }
  iframe { flex: 1; width: 100%; border: 0; }
  .attente { padding: calc(var(--haut-sûr) + 40px) 24px; }
  h1 { font-size: 40px; margin-bottom: 12px; }
</style>
