<script lang="ts">
  // Les agents : Nathan en tête avec ce qu'il reproche aujourd'hui, puis chaque agent de veille et son état (spec §44).
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { activite } from '../activite.ts';
  import { agents, editions, episodes } from '../depot.ts';
  import { etatAgent, reprises } from '../logique.ts';
  import { etatMots } from '../textes.ts';
  import { onglets } from '../onglets.ts';
  import VoletColler from '../composants/VoletColler.svelte';

  const jour = $derived(aujourdhui());
  const tous = $derived(agents());
  const nathan = $derived(tous.find((a) => a.genre === 'rappels')!);
  const veilleurs = $derived(tous.filter((a) => a.genre === 'veille'));
  const liste = $derived(reprises(activite(), jour));
  const graves = $derived(liste.filter((r) => r.jours !== null));
  const lignes = $derived(veilleurs.map((a) => {
    const eds = editions(a.id), eps = episodes(a.id);
    const derniere = eds[0]?.jour ?? null;
    const { etat } = etatAgent(a.rythme, derniere, jour);
    return { a, etat, derniere, nouveau: eds.some((e) => !e.lue) || eps.some((e) => !e.vu) };
  }));
  const attendues = $derived(lignes.filter((l) => l.etat !== 'a-jour').length);
  let coller = $state(false);
</script>

<Coque titre="Veiller." surtitre="Agents IA" relief action={{ label: 'Coller une veille', onclick: () => (coller = true) }} onglets={onglets('agents')}>
  <a class="epaisse inverse nathan" href="/agents/a/{nathan.id}">
    <span class="rubrique">{nathan.nom} · {nathan.theme}</span>
    {#if graves.length}
      <span class="dit">{graves[0].texte}</span>
      <span class="discret">{graves.length === 1 ? '1 application à reprendre' : `${graves.length} applications à reprendre`} ›</span>
    {:else}
      <span class="dit">Rien à te reprocher aujourd’hui. Continue.</span>
      {#if liste.length}<span class="discret">{liste.length === 1 ? '1 application pas encore ouverte' : `${liste.length} applications pas encore ouvertes`} ›</span>{/if}
    {/if}
  </a>

  <h2 class="rubrique g-etiq">{attendues ? `${attendues} veille${attendues > 1 ? 's' : ''} attendue${attendues > 1 ? 's' : ''}` : 'Tous à jour'}</h2>
  <ul class="g-liste">
    {#each lignes as l (l.a.id)}
      <li>
        <a class="epaisse ligne-carte" href="/agents/a/{l.a.id}">
          <span class="pastille" class:fort={l.etat === 'a-jour'}>{l.a.sigle}</span>
          <span class="corps"><strong>{l.a.nom}</strong><small>{l.a.theme}</small>
            <small class="g-etat" class:alerte={l.etat === 'en-retard'}>{etatMots(l.etat, l.derniere, jour)}</small></span>
          {#if l.nouveau}<span class="g-pt" aria-label="Nouveau"></span>{/if}
          <span aria-hidden="true">›</span>
        </a>
      </li>
    {/each}
  </ul>

  {#if coller}<VoletColler onfermer={() => (coller = false)} onrange={(id) => routeur.aller(`/agents/a/${id}`)} />{/if}
</Coque>

<style>
  .nathan span { display: block; }
  .dit { margin: 8px 0 6px; font-family: var(--serif); font-size: 21px; line-height: 1.3; }
</style>
