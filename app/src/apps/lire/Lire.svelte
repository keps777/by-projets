<script lang="ts">
  // « Dévorer » : la littérature chrétienne (spec §23). Le sous-chemin choisit la page.
  import './lire.css';
  import { routeur } from '../../routeur.svelte.ts';
  import Aujourdhui from './pages/Aujourdhui.svelte';
  import Seance from './pages/Seance.svelte';
  import Livres from './pages/Livres.svelte';
  import Ajouter from './pages/Ajouter.svelte';
  import Fiche from './pages/Fiche.svelte';
  import Synthese from './pages/Synthese.svelte';
  import Enseigner from './pages/Enseigner.svelte';
  import Projets from './pages/Projets.svelte';
  import NouveauProjet from './pages/NouveauProjet.svelte';
  import Projet from './pages/Projet.svelte';
  import Cahier from './pages/Cahier.svelte';
  import Noter from './pages/Noter.svelte';
  import Parcours from './pages/Parcours.svelte';
  import Regle from './pages/Regle.svelte';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const segs = $derived((params.reste ?? '').split('/').filter(Boolean));
  const page = $derived(segs[0] ?? '');
  const id = $derived(segs[1] ?? '');

  // Les anciennes adresses (onglets d'avant) mènent aux nouvelles.
  const ANCIENNES: Record<string, string> = { carnet: '/lire/cahier', relire: '/lire/cahier', moi: '/lire/parcours' };
  $effect(() => { const cible = ANCIENNES[page]; if (cible) routeur.aller(cible + routeur.recherche, true); });
</script>

{#key segs.join('/')}
  {#if page === 'seance'}<Seance />
  {:else if page === 'livres'}<Livres />
  {:else if page === 'ajouter'}<Ajouter />
  {:else if page === 'livre' && id}<Fiche {id} />
  {:else if page === 'synthese' && id}<Synthese {id} />
  {:else if page === 'enseigner' && id}<Enseigner {id} />
  {:else if page === 'projets'}<Projets />
  {:else if page === 'projet' && id === 'nouveau'}<NouveauProjet />
  {:else if page === 'projet' && id}<Projet {id} />
  {:else if page === 'noter'}<Noter />
  {:else if page === 'cahier' || page === 'carnet' || page === 'relire'}<Cahier />
  {:else if page === 'parcours' || page === 'moi'}<Parcours />
  {:else if page === 'regle'}<Regle />
  {:else}<Aujourdhui />{/if}
{/key}
