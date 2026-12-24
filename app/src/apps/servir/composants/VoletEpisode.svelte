<script lang="ts">
  import Volet from '../../../ui/Volet.svelte';
  import Oter from './Oter.svelte';
  import { garderEpisode, oterEpisode } from '../depot.ts';
  import { etapeSuivante } from '../logique.ts';
  import { EN_LIGNE, ETAPES, GENRES, type Episode, type Etape, type Genre } from '../modele.ts';
  import { copier, partager, peutPartager } from '../partage.ts';

  let { ouvert, ep = null, onfermer }: { ouvert: boolean; ep?: Episode | null; onfermer: () => void } = $props();

  let titre = $state(''), genre = $state<Genre>('quiz'), pour = $state(''), etape = $state<Etape>(0), prevu = $state(''), lien = $state(''), note = $state('');
  let etait = false;
  $effect.pre(() => {
    if (ouvert && !etait) {
      titre = ep?.titre ?? ''; genre = ep?.genre ?? 'quiz'; pour = ep?.pour ?? ''; etape = ep?.etape ?? 0;
      prevu = ep?.prevu ?? ''; lien = ep?.lien ?? ''; note = ep?.note ?? '';
    }
    etait = ouvert;
  });
  const garder = (e: Etape = etape) => { if (garderEpisode({ id: ep?.id, titre, genre, pour, etape: e, prevu: prevu || null, lien, note })) onfermer(); };
  const annonce = $derived(`${titre.trim()}\n${lien.trim()}`);
  const nom = $derived(ep ? 'Épisode' : 'Nouvel épisode');
</script>

<Volet {ouvert} {onfermer} label={nom}>
  <form class="formulaire" onsubmit={(e) => { e.preventDefault(); garder(); }}>
    <h2>{nom}</h2>
    <label><span class="rubrique">Titre</span><input class="champ" bind:value={titre} maxlength="80" autocomplete="off" /></label>
    <div class="puces" role="group" aria-label="Genre">
      {#each Object.entries(GENRES) as [k, v] (k)}<button type="button" class="puce" aria-pressed={genre === k} onclick={() => (genre = k as Genre)}>{v}</button>{/each}
    </div>
    <div class="puces" role="group" aria-label="Étape">
      {#each ETAPES as v, i (v)}<button type="button" class="puce" aria-pressed={etape === i} onclick={() => (etape = i as Etape)}>{v}</button>{/each}
    </div>
    {#if ep && etape < EN_LIGNE}
      <button type="button" class="bouton" disabled={!titre.trim()} onclick={() => garder(etapeSuivante(etape))}>Passer à : {ETAPES[etapeSuivante(etape)]}</button>
    {/if}
    <div class="deux">
      <label><span class="rubrique">Pour qui, où</span><input class="champ" bind:value={pour} maxlength="30" autocomplete="off" /></label>
      <label><span class="rubrique">Date visée</span><input class="champ" type="date" bind:value={prevu} /></label>
    </div>
    <label><span class="rubrique">Lien (facultatif)</span><input class="champ" inputmode="url" bind:value={lien} autocomplete="off" autocapitalize="off" /></label>
    {#if etape === EN_LIGNE && lien.trim()}
      <div class="deux">
        {#if peutPartager()}<button type="button" class="bouton" onclick={() => partager(annonce)}>Partager</button>{/if}
        <button type="button" class="bouton" class:seul={!peutPartager()} onclick={() => copier(annonce, 'Titre et lien copiés')}>Copier le lien</button>
      </div>
    {/if}
    <label><span class="rubrique">Notes</span><textarea class="champ" rows="3" bind:value={note} maxlength="2000"></textarea></label>
    <button type="submit" class="valider" disabled={!titre.trim()}>Garder</button>
    {#if ep}<Oter label="Supprimer l’épisode" onoter={() => { oterEpisode(ep!.id); onfermer(); }} />{/if}
  </form>
</Volet>
