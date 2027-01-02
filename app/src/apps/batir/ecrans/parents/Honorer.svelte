<script lang="ts">
  // Honorer et servir : des gestes à cocher, « Donner », et ce que j'ai fait ce mois.
  import { moisDe } from '@core/dates.ts';
  import Coque from '../../../commun/Coque.svelte';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import { dire } from '../../../../ui/toast.svelte.ts';
  import FormGeste from '../../composants/FormGeste.svelte';
  import Rang from '../../composants/Rang.svelte';
  import { jourEnMots, pluriel } from '../../logique.ts';
  import { gestes, poserGeste, retirerGeste, TITRE_PARENTS } from '../../magasin.ts';
  import type { Geste } from '../../modele.ts';
  import { onglets } from '../../onglets.ts';
  import { HONORER_PARENTS } from '../../propositions.ts';

  const auj = $derived(aujourdhui());
  const faits = $derived(gestes().filter((g) => moisDe(g.jour) === moisDe(auj)).sort((a, b) => b.jour.localeCompare(a.jour)));
  const deja = (texte: string) => gestes().find((g) => g.jour === auj && g.texte === texte);
  let geste = $state<Geste | 'nouveau' | null>(null);

  function basculer(texte: string) {
    const g = deja(texte);
    if (g) retirerGeste(g.id);
    else { poserGeste(texte); dire('Noté'); }
  }
</script>

<Coque relief surtitre={TITRE_PARENTS} titre="Les honorer" action={{ label: 'Noter un geste que j’ai fait', onclick: () => (geste = 'nouveau') }} onglets={onglets('honorer')}>
  <figure class="bt-haut">
    <blockquote>« Honore ton père et ta mère », (c’est le premier commandement avec promesse,)</blockquote>
    <figcaption>Éphésiens 6:2 · Darby</figcaption>
  </figure>

  <a class="epaisse ligne-carte" href="/donner"><span class="corps"><strong>Donner</strong><small>Honorer aussi avec mon argent</small></span><span class="droite">→</span></a>

  <h2>Aujourd’hui, je peux</h2>
  <section class="epaisse" aria-label="Façons de les servir">
    {#each HONORER_PARENTS as h (h)}<Rang texte={h} coche={!!deja(h)} oncoche={() => basculer(h)} />{/each}
  </section>

  <h2>Ce mois-ci</h2>
  <p class="discret vide-ligne">{faits.length ? pluriel(faits.length, 'geste') : 'Aucun geste noté'}.</p>
  {#if faits.length}
    <section class="epaisse" aria-label="Mes gestes du mois">
      {#each faits as g (g.id)}<Rang texte={g.texte} petit={jourEnMots(g.jour, auj)} onouvrir={() => (geste = g)} />{/each}
    </section>
  {/if}
</Coque>

<FormGeste {geste} onfermer={() => (geste = null)} />

<style>
  .bt-haut { margin: -6px 0 18px; }
</style>
