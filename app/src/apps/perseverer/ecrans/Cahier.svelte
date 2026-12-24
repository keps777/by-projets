<script lang="ts">
  import { ajouterJours } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Jour from '../composants/Jour.svelte';
  import Pile from '../composants/Pile.svelte';
  import Verset from '../composants/Verset.svelte';
  import { HEBREUX, type Donnees, type Note } from '../modele.ts';
  import { aNoter } from '../calendrier.ts';
  import { court } from '../dates.ts';
  import { onglets } from '../onglets.ts';

  let { donnees, auj }: { donnees: Donnees; auj: string } = $props();

  let combien = $state(20);
  const notes = $derived([...donnees.notes].sort((a, b) => b.jour.localeCompare(a.jour) || b.id.localeCompare(a.id)));
  const prieres = $derived(notes.filter((n) => n.prier && n.jour >= ajouterJours(auj, -29)).slice(0, 3));
  const extrait = (n: Note) => n.recu || n.donne || n.prier || 'Nous nous sommes vus.';

  function noter(): void {
    const o = aNoter(donnees.rencontres, donnees.notes, auj);
    routeur.aller(o ? `/perseverer/cahier/nouvelle?r=${o.rencontre.id}&j=${o.jour}` : '/perseverer/cahier/nouvelle');
  }
</script>

<Coque relief titre="Ce que vous vivez" surtitre="Cahier" action={{ label: 'Noter une rencontre', onclick: noter }} onglets={onglets('cahier')}>
  <Pile nombre={notes.length} />
  {#if prieres.length}
    <section class="epaisse inverse" aria-label="Pour qui prier">
      <p class="rubrique">Pour qui prier</p>
      {#each prieres as n (n.id)}<p class="priere">{n.prier}<small class="discret">{n.titre} · {court(n.jour, auj)}</small></p>{/each}
    </section>
  {/if}
  {#each notes.slice(0, combien) as n (n.id)}
    <a class="epaisse" href={`/perseverer/cahier/note/${n.id}`}>
      <span class="ligne-carte">
        <Jour jour={n.jour} ici={n.jour === auj} />
        <span class="corps"><strong>{n.titre}</strong><small class="extrait">{extrait(n)}</small></span>
        <span class="droite">{n.jour.slice(0, 7) === auj.slice(0, 7) ? '' : court(n.jour, auj)}</span>
      </span>
    </a>
  {:else}
    <p class="discret centre">Après une rencontre : ce que tu as reçu, ce que tu as donné, pour qui prier.</p>
  {/each}
  {#if notes.length > combien}<button type="button" class="lien bloc" onclick={() => (combien += 30)}>Voir plus</button>{/if}
  <Verset {...HEBREUX} />
</Coque>
