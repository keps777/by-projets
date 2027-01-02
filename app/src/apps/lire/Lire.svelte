<script lang="ts">
  // « Dévorer » : la littérature chrétienne (spec §23). Le sous-chemin choisit la page.
  import './lire.css';
  import { routeur } from '../../routeur.svelte.ts';
  import Accueil from './pages/Accueil.svelte';
  import Seance from './pages/Seance.svelte';
  import Ajouter from './pages/Ajouter.svelte';
  import NouveauProjet from './pages/NouveauProjet.svelte';
  import Projet from './pages/Projet.svelte';
  import Cahier from './pages/Cahier.svelte';
  import Noter from './pages/Noter.svelte';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const segs = $derived((params.reste ?? '').split('/').filter(Boolean));
  const page = $derived(segs[0] ?? '');
  const id = $derived(segs[1] ?? '');

  // Les anciennes adresses mènent aux écrans gardés.
  const NOTES = ['carnet', 'relire', 'cahier'];
  const RETIREES = ['livres', 'livre', 'synthese', 'enseigner', 'projets', 'parcours', 'moi', 'regle'];
  $effect(() => {
    const cible = NOTES.includes(page) ? '/lire/notes' : RETIREES.includes(page) ? '/lire' : null;
    if (cible) routeur.aller(cible, true);
  });
</script>

{#key segs.join('/')}
  {#if page === 'seance'}<Seance />
  {:else if page === 'ajouter'}<Ajouter />
  {:else if page === 'projet' && id === 'nouveau'}<NouveauProjet />
  {:else if page === 'projet' && id}<Projet {id} />
  {:else if page === 'noter'}<Noter />
  {:else if page === 'notes'}<Cahier />
  {:else}<Accueil />{/if}
{/key}
