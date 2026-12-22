<script lang="ts">
  // « Winning Muslim » (spec §30) : parler de Jésus à ses amis musulmans. `params.reste` choisit la vue.
  import './wm.css';
  import Accueil from './ecrans/Accueil.svelte';
  import Direct from './ecrans/Direct.svelte';
  import Evangile from './ecrans/Evangile.svelte';
  import Reponse from './ecrans/Reponse.svelte';
  import Montrer from './ecrans/Montrer.svelte';
  import Exercice from './ecrans/Exercice.svelte';
  import Projets from './ecrans/Projets.svelte';
  import Ami from './ecrans/Ami.svelte';
  import Cahier from './ecrans/Cahier.svelte';
  import Parcours from './ecrans/Parcours.svelte';
  import Feuilles from './composants/Feuilles.svelte';
  import { ecran } from './etat.svelte.ts';
  import { questionDe } from './contenu/questions.ts';

  let { params = {} }: { params?: Record<string, string> } = $props();
  const segments = $derived((params.reste ?? '').split('/'));
  const vue = $derived(segments[0]);
  const id = $derived(segments[1]);
  const question = $derived(vue === 'question' ? questionDe(id) : undefined);

  // Une feuille ouverte ne suit pas d'une vue à l'autre.
  $effect(() => { void params.reste; ecran.feuille = null; });
</script>

<div class="wm">
  {#if vue === 'direct'}
    <Direct />
  {:else if vue === 'evangile'}
    <Evangile />
  {:else if question}
    {#key question.id}<Reponse {question} />{/key}
  {:else if vue === 'montrer'}
    <Montrer depart={id} />
  {:else if vue === 'exercice'}
    {#key id}<Exercice cible={questionDe(id)?.id ?? null} />{/key}
  {:else if vue === 'projets'}
    <Projets />
  {:else if vue === 'ami' && id}
    <Ami {id} />
  {:else if vue === 'cahier'}
    <Cahier />
  {:else if vue === 'parcours'}
    <Parcours />
  {:else}
    <Accueil />
  {/if}
  <Feuilles />
</div>
