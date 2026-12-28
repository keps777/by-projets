<script lang="ts">
  // Honorer : prier, remercier, donner, servir ; ce que j'ai fait ce mois.
  import { moisDe } from '@core/dates.ts';
  import Coque from '../../../commun/Coque.svelte';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import { dire } from '../../../../ui/toast.svelte.ts';
  import FormGeste from '../../composants/FormGeste.svelte';
  import Message, { type Brouillon } from '../../composants/Message.svelte';
  import Rang from '../../composants/Rang.svelte';
  import { priees } from '../../depot.ts';
  import { jourEnMots, nomDe, pluriel } from '../../logique.ts';
  import { base, gestes, poserGeste, prenom, retirerGeste } from '../../magasin.ts';
  import type { Geste } from '../../modele.ts';
  import { onglets } from '../../onglets.ts';
  import { HONORER } from '../../propositions.ts';

  const auj = $derived(aujourdhui());
  const prie = $derived(priees().filter((p) => moisDe(p.jour) === moisDe(auj)).length);
  const faits = $derived(gestes().filter((g) => moisDe(g.jour) === moisDe(auj)).sort((a, b) => b.jour.localeCompare(a.jour)));
  const deja = (texte: string) => gestes().find((g) => g.jour === auj && g.texte === texte);
  let geste = $state<Geste | 'nouveau' | null>(null), brouillon = $state<Brouillon | null>(null);

  function basculer(texte: string) {
    const g = deja(texte);
    if (g) retirerGeste(g.id);
    else { poserGeste(texte); dire('Une pierre de plus'); }
  }
  const merci = () => { brouillon = { titre: 'Le remercier', texte: 'Merci pour le temps et le soin donnés. Je rends grâce à Dieu et je prie pour la suite.' }; };
</script>

<Coque relief surtitre={`${nomDe(prenom())} et Moi`} titre="L’honorer" action={{ label: 'Noter un geste pour l’honorer', onclick: () => (geste = 'nouveau') }} onglets={onglets('honorer')}>
  <figure class="bt-haut">
    <blockquote>« … de les estimer très haut en amour à cause de leur œuvre. »</blockquote>
    <figcaption>1 Thessaloniciens 5:13 · Darby</figcaption>
  </figure>

  <div class="clavier" style="--col: 3">
    <button type="button" class="touche" onclick={merci}>Le remercier</button>
    <a class="touche" href="/donner">Donner</a>
    <a class="touche" href={`${base()}/moments`}>Le servir</a>
  </div>

  <h2>Aujourd’hui, je peux</h2>
  <section class="epaisse" aria-label="Façons de l’honorer">
    {#each HONORER as h (h)}<Rang texte={h} coche={!!deja(h)} oncoche={() => basculer(h)} />{/each}
  </section>

  <h2>Ce mois-ci</h2>
  <p class="discret vide-ligne">{prie ? `Tu as prié pour lui ${pluriel(prie, 'jour')}` : 'Aucun jour de prière noté'} · {pluriel(faits.length, 'geste')}.</p>
  {#if faits.length}
    <section class="epaisse" aria-label="Mes gestes du mois">
      {#each faits.slice(0, 6) as g (g.id)}<Rang texte={g.texte} petit={jourEnMots(g.jour, auj)} onouvrir={() => (geste = g)} />{/each}
    </section>
  {/if}
  <div class="liens"><a class="lien" href={`${base()}/pont`}>Son anniversaire et les dates à retenir</a></div>
</Coque>

<FormGeste {geste} onfermer={() => (geste = null)} />
<Message {brouillon} onfermer={() => (brouillon = null)} />

<style>
  .bt-haut { margin: -6px 0 18px; }
</style>
