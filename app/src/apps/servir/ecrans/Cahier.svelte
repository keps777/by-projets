<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Pile from '../composants/Pile.svelte';
  import { conversations, personnes } from '../depot.ts';
  import { dateCourte, parRecence } from '../logique.ts';
  import { SUITES } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  const liste = $derived(parRecence(conversations()));
  const noms = $derived(new Map(personnes().map((p) => [p.id, p.prenom])));
</script>

<Coque relief titre="Ce qui s’est dit" surtitre="Cahier" action={{ label: 'Noter une conversation', onclick: () => routeur.aller('/servir/retour') }} onglets={onglets('cahier')}>
  <Pile {liste} />
  {#each liste as c (c.id)}
    <a class="epaisse page" href="/servir/retour?c={c.id}">
      <span class="tete"><span class="nom">{noms.get(c.personne) ?? 'Quelqu’un'}</span><span class="type">{dateCourte(c.jour, aujourdhui())}</span></span>
      {#if c.entendu || c.dit}<span class="extrait">{c.entendu || c.dit}</span>{/if}
      <span class="suite" class:rouge={c.suite === 'question'}>{SUITES.find((s) => s.id === c.suite)?.nom}{c.pas ? ` · ${c.pas}` : ''}</span>
    </a>
  {:else}
    <div class="epaisse">Après chaque conversation, note ce que tu as entendu, ce que tu as dit et le prochain pas.</div>
  {/each}
</Coque>
