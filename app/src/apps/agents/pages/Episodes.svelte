<script lang="ts">
  // Tous les épisodes vidéo, du plus récent au plus ancien, avec leur agent (spec §44).
  import Coque from '../../commun/Coque.svelte';
  import { agents, episodes, modifierEpisode } from '../depot.ts';
  import { dateCourte } from '../textes.ts';
  import { onglets } from '../onglets.ts';
  import Video from '../composants/Video.svelte';
  import Affiche from '../composants/Affiche.svelte';
  import AjouterVideo from '../composants/AjouterVideo.svelte';

  const tous = $derived(agents());
  const liste = $derived(tous.flatMap((a) => episodes(a.id).map((e) => ({ e, a }))).sort((x, y) => y.e.jour.localeCompare(x.e.jour)));
  let ouvert = $state<string | null>(null);
</script>

<Coque titre="Regarder." surtitre="Agents IA" relief onglets={onglets('episodes')}>
  {#if !liste.length}
    <p class="discret">Aucun épisode pour l’instant. Dans la zone d’un agent, « Préparer le podcast » te guide pas à pas dans NotebookLM.</p>
  {:else}
    <ul class="g-liste">
      {#each liste as { e, a } (e.id)}
        <li class="carte-ep">
          {#if ouvert === e.id && e.media}<Video episode={e} onvu={() => { if (!e.vu) modifierEpisode(e.id, { vu: true }); }} />
          {:else}
            <button type="button" class="poster" aria-label="Regarder {e.titre}" onclick={() => { if (e.media) ouvert = e.id; else if (e.lien) { if (!e.vu) modifierEpisode(e.id, { vu: true }); window.open(e.lien, '_blank', 'noopener'); } }}><Affiche agent={a} episode={e} /></button>
          {/if}
          <div class="sous"><span class="discret">{a.nom} · {dateCourte(e.jour, true)}{!e.vu ? ' · nouveau' : ''}</span>{#if !e.media}<AjouterVideo episode={e} />{/if}</div>
        </li>
      {/each}
    </ul>
  {/if}
</Coque>

<style>
  .carte-ep { margin: 0 0 24px; }
  .poster { display: block; width: 100%; padding: 0; border: 0; background: none; border-radius: 16px; box-shadow: 0 6px 0 var(--r-tranche-inv); }
  .sous { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 12px; flex-wrap: wrap; }
</style>
