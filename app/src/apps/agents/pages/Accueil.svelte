<script lang="ts">
  // L'accueil : la salle de veille (les neuf agents autour de l'antenne), ce que dit Nathan, puis le clavier des agents (spec §44).
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { activite } from '../activite.ts';
  import { agents, editions, episodes } from '../depot.ts';
  import { EMBLEMES } from '../emblemes.ts';
  import { etatAgent, reprises } from '../logique.ts';
  import { place } from '../vue.ts';
  import { onglets } from '../onglets.ts';
  import Salle from '../composants/Salle.svelte';
  import VoletColler from '../composants/VoletColler.svelte';

  const jour = $derived(aujourdhui());
  const tous = $derived(agents());
  const liste = $derived(reprises(activite(), jour));
  const graves = $derived(liste.filter((r) => r.jours !== null));
  const places = $derived(tous.map((a) => {
    const eds = editions(a.id), eps = episodes(a.id);
    const { etat, jours } = etatAgent(a.rythme, eds[0]?.jour ?? null, jour);
    return place(a, etat, jours, eds.some((e) => !e.lue) || eps.some((e) => !e.vu), graves.length);
  }));
  const nathan = $derived(tous.find((a) => a.genre === 'rappels')!);
  const neufs = $derived(places.filter((p) => p.neuf).length);
  const attendues = $derived(places.filter((p) => p.agent.genre === 'veille' && (p.etat === 'Attendue' || p.etat === 'En retard' || p.etat === 'À lancer')).length);
  const dernier = $derived(tous.flatMap((a) => episodes(a.id).map((e) => ({ e, a }))).sort((x, y) => y.e.jour.localeCompare(x.e.jour))[0] ?? null);
  let coller = $state(false);
</script>

<Coque titre="Veiller." surtitre="Agents IA" relief action={{ label: 'Coller une veille', onclick: () => (coller = true) }} onglets={onglets('agents')}>
  <p class="discret chapeau">{neufs ? `${neufs} agent${neufs > 1 ? 's ont' : ' a'} du neuf pour toi.` : attendues ? `${attendues} veille${attendues > 1 ? 's' : ''} à lancer ou attendue${attendues > 1 ? 's' : ''}.` : 'Tous tes agents sont à jour.'}</p>
  <Salle {places} />

  <a class="epaisse inverse nathan" href="/agents/a/{nathan.id}">
    <span class="rubrique">{nathan.nom} veille sur tes applications</span>
    <span class="dit">{graves.length ? graves[0].texte : 'Rien à te reprocher aujourd’hui. Continue.'}</span>
    {#if graves.length > 1}<span class="discret">Et {graves.length - 1} autre{graves.length > 2 ? 's' : ''} à reprendre ›</span>{/if}
  </a>

  {#if dernier}
    <a class="epaisse ligne-carte episode" href="/agents/a/{dernier.a.id}">
      <span class="lecture" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="currentColor" /></svg></span>
      <span class="corps"><strong>{dernier.e.titre}</strong><small>Dernier podcast · {dernier.a.nom}</small></span>
      {#if !dernier.e.vu}<span class="g-pt" aria-label="Pas encore vu"></span>{/if}
    </a>
  {/if}

  <h2 class="rubrique g-etiq">Tes agents</h2>
  <div class="clavier" style="--col: 3">
    {#each places as p (p.agent.id)}
      <button type="button" class="touche agent" class:active={p.ton === 'fort' && p.agent.genre === 'veille'} onclick={() => routeur.aller(`/agents/a/${p.agent.id}`)}>
        {#if p.neuf}<span class="g-pt coin" aria-label="Du neuf"></span>{/if}
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={EMBLEMES[p.agent.id]} /></svg>
        <b>{p.agent.nom}</b>
        <small class:alerte={p.ton === 'rouge' || p.etat === 'En retard'}>{p.etat}</small>
      </button>
    {/each}
  </div>

  {#if coller}<VoletColler onfermer={() => (coller = false)} onrange={(id) => routeur.aller(`/agents/a/${id}`)} />{/if}
</Coque>

<style>
  .chapeau { margin: -10px 0 4px; }
  .nathan span { display: block; }
  .nathan .dit { margin: 8px 0 6px; font-family: var(--serif); font-size: 21px; line-height: 1.3; }
  .episode .lecture { flex: none; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--encre); color: var(--papier); box-shadow: 0 4px 0 var(--r-tranche-inv); }
  .agent { min-height: 104px; gap: 4px; }
  .agent b { font-size: 14px; }
  .agent small { font-size: 11px; font-weight: 500; opacity: 0.7; }
  .agent small.alerte { color: var(--rouge); opacity: 1; font-weight: 700; }
  .agent.active small.alerte { color: var(--papier); }
  .coin { position: absolute; top: 8px; right: 8px; }
</style>
