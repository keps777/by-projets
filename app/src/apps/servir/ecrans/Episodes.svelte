<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Plateau from '../composants/Plateau.svelte';
  import VoletEpisode from '../composants/VoletEpisode.svelte';
  import { episodes } from '../depot.ts';
  import { etapeEnVue, parEtape, trierEpisodes, typeEpisode } from '../logique.ts';
  import { ETAPES, type Episode } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  const liste = $derived(trierEpisodes(episodes()));
  const vue = $derived(etapeEnVue(liste));
  const prochain = $derived(vue === null ? null : liste[0]);
  let ouvert = $state(false), ep = $state<Episode | null>(null);
  const ouvrir = (e: Episode | null) => { ep = e; ouvert = true; };
</script>

<Coque relief titre="Qu’est-ce qui sort bientôt&nbsp;?" surtitre="Épisodes" action={{ label: 'Nouvel épisode', onclick: () => ouvrir(null) }} onglets={onglets('episodes')}>
  <Plateau comptes={parEtape(liste)} {vue} />
  {#if liste.length}
    <div class="titre-liste"><h2>Sur le plateau</h2><span class="discret">{liste.length} épisode{liste.length > 1 ? 's' : ''}</span></div>
    {#each liste as e (e.id)}
      <button type="button" class="epaisse episode" onclick={() => ouvrir(e)}>
        <span class="tete"><span class="nom">{e.titre}</span><span class="type">{typeEpisode(e, aujourdhui())}</span></span>
        <span class="segments" role="img" aria-label="Étape : {ETAPES[e.etape]}">
          {#each ETAPES as _, i (i)}<span class:plein={i <= e.etape} class:ici={e.id === prochain?.id && i === e.etape}></span>{/each}
        </span>
      </button>
    {/each}
  {:else}
    <div class="epaisse">Ta première idée : un quiz, un court film. Elle avancera d’un poste à l’autre jusqu’à la mise en ligne.</div>
  {/if}
</Coque>
<VoletEpisode {ouvert} {ep} onfermer={() => (ouvert = false)} />
