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
  import Chrono from './ecrans/Chrono.svelte';
  import Bulletins from './ecrans/Bulletins.svelte';
  import Bulletin from './ecrans/Bulletin.svelte';
  import CahierLivre from './ecrans/CahierLivre.svelte';
  import Lecture from '../../screens/carnet/Bibliotheque.svelte';
  import Enregistrer from './composants/Enregistrer.svelte';
  import { CAHIERS, cahierDe } from './cahiers.ts';
  import { etatChrono } from './magasin.svelte.ts';
  import { ouvrirLibre } from './chrono.svelte.ts';
  import { routeur } from '../../routeur.svelte.ts';
  import { garderLibre, ui } from './etat.svelte.ts';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const segments = $derived((params.reste ?? '').split('/'));
  const vue = $derived(segments[0]);
  const id = $derived(segments[1]);
  const cahierLu = $derived(CAHIERS.find((c) => c.id === routeur.params.get('livre')));

  // Les anciennes adresses mènent à leur remplaçant.
  const ANCIENNES: Record<string, string> = { jusquici: '/priere/parcours', psaume: '/priere/psaumes', voix: '/priere/psaumes', p: '/priere', temps: '/priere' };
  $effect(() => {
    if (ANCIENNES[vue]) routeur.aller(ANCIENNES[vue], true);
    // L'adresse réelle, pas la vue : après l'enregistrement, on est déjà parti vers « Ton psaume ».
    else if (!ui.priere && routeur.chemin === '/priere/seance') routeur.aller('/priere', true);
    else if (!ui.libre && routeur.chemin === '/priere/chrono') {
      // Un chrono lancé ailleurs (onglet Jour) s'ouvre avec ses onglets ; sans chrono, rien à montrer.
      if (etatChrono() === 'cours' && !ui.priere) ouvrirLibre(); else routeur.aller('/priere', true);
    }
  });
  // Le temps a été noté ou effacé ailleurs : les onglets n'ont plus d'objet.
  $effect(() => { if (ui.libre && etatChrono() === 'repos') garderLibre(null); });
</script>

<div class="priere">
  {#if vue === 'seance' && ui.priere}<Seance />
  {:else if vue === 'chrono' && ui.libre}<Chrono />
  {:else if vue === 'bulletins'}<Bulletins />
  {:else if vue === 'bulletin' && id}{#key id}<Bulletin {id} />{/key}
  {:else if vue === 'grace'}<Grace />
  {:else if vue === 'difficile'}<Difficile />
  {:else if vue === 'eux'}<Eux {id} />
  {:else if vue === 'cahier'}<Mercis />
  {:else if vue === 'livre' && cahierDe(id)}{#key id}<CahierLivre cahier={cahierDe(id)!} />{/key}
  {:else if vue === 'lecture'}<Lecture fermerLecture={() => routeur.retour('/priere/cahier')} mot={cahierLu ? [cahierLu.mot, cahierLu.mots] : undefined} />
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
