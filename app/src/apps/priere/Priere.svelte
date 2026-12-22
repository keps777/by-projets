<script lang="ts">
  // « Prier » (spec §22) : le temps de prière seul. `params.reste` choisit la vue.
  import './priere.css';
  import Accueil from './ecrans/Accueil.svelte';
  import Seance from './ecrans/Seance.svelte';
  import Grace from './ecrans/Grace.svelte';
  import Difficile from './ecrans/Difficile.svelte';
  import Eux from './ecrans/Eux.svelte';
  import Mercis from './ecrans/Mercis.svelte';
  import Sujets from './ecrans/Sujets.svelte';
  import Personnes from './ecrans/Personnes.svelte';
  import Psaumes from './ecrans/Psaumes.svelte';
  import Exauce from './ecrans/Exauce.svelte';
  import Projets from './ecrans/Projets.svelte';
  import Projet from './ecrans/Projet.svelte';
  import Parcours from './ecrans/Parcours.svelte';
  import Journee from './ecrans/Journee.svelte';
  import Temps from './ecrans/Temps.svelte';
  import Reglages from './ecrans/Reglages.svelte';
  import Enregistrer from './composants/Enregistrer.svelte';
  import { routeur } from '../../routeur.svelte.ts';
  import { ui } from './etat.svelte.ts';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const segments = $derived((params.reste ?? '').split('/'));
  const vue = $derived(segments[0]);
  const id = $derived(segments[1]);

  // Les anciennes adresses mènent à leur remplaçant.
  const ANCIENNES: Record<string, string> = { jusquici: '/priere/parcours', psaume: '/priere/psaumes', voix: '/priere/psaumes', p: '/priere', temps: '/priere' };
  $effect(() => {
    if (ANCIENNES[vue]) routeur.aller(ANCIENNES[vue], true);
    // L'adresse réelle, pas la vue : après l'enregistrement, on est déjà parti vers « Ton psaume ».
    else if (!ui.priere && routeur.chemin === '/priere/seance') routeur.aller('/priere', true);
  });
</script>

<div class="priere">
  {#if vue === 'seance' && ui.priere}<Seance />
  {:else if vue === 'grace'}<Grace />
  {:else if vue === 'difficile'}<Difficile />
  {:else if vue === 'eux'}<Eux {id} />
  {:else if vue === 'cahier'}<Mercis />
  {:else if vue === 'sujets'}{#key id}<Sujets segment={id} />{/key}
  {:else if vue === 'personnes'}<Personnes />
  {:else if vue === 'psaumes'}<Psaumes jour={id} />
  {:else if vue === 'exauce' && id}<Exauce {id} />
  {:else if vue === 'projets'}<Projets />
  {:else if vue === 'projet' && id}<Projet {id} />
  {:else if vue === 'parcours'}<Parcours />
  {:else if vue === 'journee'}<Journee jour={id} />
  {:else if vue === 'temps-fait'}<Temps />
  {:else if vue === 'reglages'}<Reglages />
  {:else}<Accueil />{/if}

  <!-- La feuille vit hors des écrans : elle garde les couleurs du papier. -->
  <div class="signet hors"><Enregistrer /></div>
</div>

<style>
  .hors { position: absolute; width: 0; height: 0; }
</style>
