<script lang="ts">
  // Tous les épisodes vidéo, du plus récent au plus ancien, avec leur agent (spec §44).
  import Coque from '../../commun/Coque.svelte';
  import { agents, episodes, modifierEpisode } from '../depot.ts';
  import { dateCourte } from '../textes.ts';
  import { onglets } from '../onglets.ts';
  import Video from '../composants/Video.svelte';

  const tous = $derived(agents());
  const liste = $derived(tous.flatMap((a) => episodes(a.id).map((e) => ({ e, a }))).sort((x, y) => y.e.jour.localeCompare(x.e.jour)));
  let ouvert = $state<string | null>(null);
</script>

<Coque titre="Regarder." surtitre="Agents IA" relief onglets={onglets('episodes')}>
  {#if !liste.length}
    <p class="discret">Aucun épisode pour l’instant. Dans la zone d’un agent, « Préparer le podcast » te guide pas à pas dans NotebookLM.</p>
  {:else}
    <ul class="g-liste filets">
      {#each liste as { e, a } (e.id)}
        <li class="g-point">
          <button type="button" class="rang" onclick={() => (ouvert = ouvert === e.id ? null : e.id)} aria-expanded={ouvert === e.id}>
            <span><span class="qui">{a.nom} · {dateCourte(e.jour, true)}</span><b>{e.titre}</b></span>
            {#if !e.vu}<span class="g-pt" aria-label="Pas encore vu"></span>{/if}
          </button>
          {#if ouvert === e.id}<Video episode={e} onvu={() => { if (!e.vu) modifierEpisode(e.id, { vu: true }); }} />{/if}
        </li>
      {/each}
    </ul>
  {/if}
</Coque>

<style>
  .rang b { font-weight: 600; font-size: 16px; }
  .qui { display: block; }
</style>
