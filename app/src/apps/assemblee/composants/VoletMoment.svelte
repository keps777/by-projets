<script lang="ts">
  // Un moment du programme : son titre, qui s'en charge, le passage pour la Parole ; l'ordre et le retrait (spec §43).
  import Volet from '../../../ui/Volet.svelte';
  import { nouvelId } from '@core/ids.ts';
  import { lirePassage } from '../../disciple/passage.ts';
  import Supprimer from './Supprimer.svelte';
  import { GENRES, LISTE_GENRES, type Genre, type Moment } from '../modele.ts';

  let { moment, programme, prenoms, onchange, onfermer }: {
    /** null : un nouveau moment. */ moment: Moment | null; programme: Moment[]; prenoms: string[];
    onchange: (p: Moment[]) => void; onfermer: () => void;
  } = $props();

  const de = (() => moment)();
  let genre = $state<Genre>(de?.genre ?? 'autre');
  let titre = $state(de?.titre ?? '');
  let qui = $state(de?.qui ?? '');
  let passage = $state(de?.passage ?? '');
  const choix = $derived(['Moi', ...prenoms.filter((p) => p !== 'Moi')]);
  const i = $derived(moment ? programme.findIndex((m) => m.id === moment.id) : -1);

  const saisi = (): Moment => ({ id: moment?.id ?? nouvelId(), genre, titre: titre.trim() || GENRES[genre], qui: qui.trim(), passage: genre === 'parole' ? passage.trim() : '' });
  function garder(e: SubmitEvent) {
    e.preventDefault();
    onchange(moment ? programme.map((m) => (m.id === moment.id ? saisi() : m)) : [...programme, saisi()]);
    onfermer();
  }
  function deplacer(d: -1 | 1) {
    const n = programme.map((m) => (m.id === moment?.id ? saisi() : m));
    [n[i], n[i + d]] = [n[i + d], n[i]];
    onchange(n);
  }
</script>

<Volet ouvert {onfermer} label={moment ? 'Modifier un moment' : 'Ajouter un moment'}>
  <form class="forme" onsubmit={garder}>
    <h2>{moment ? moment.titre || GENRES[moment.genre] : 'Un moment'}</h2>
    {#if !moment}
      <div class="puces" role="group" aria-label="Sorte de moment">
        {#each LISTE_GENRES as g (g)}<button type="button" class="puce" aria-pressed={genre === g} onclick={() => (genre = g)}>{GENRES[g]}</button>{/each}
      </div>
    {/if}
    <label>Titre<input class="champ" bind:value={titre} maxlength="40" placeholder={GENRES[genre]} /></label>
    {#if genre === 'parole'}
      <label>Passage<input class="champ" bind:value={passage} maxlength="40" placeholder="Jean 15.1-8" autocomplete="off" /></label>
      {#if passage.trim() && !lirePassage(passage)}<p class="rappel">Écris par exemple « Jean 15.1-8 » pour lire le texte pendant la rencontre.</p>{/if}
    {/if}
    <label>Qui s’en charge ?<input class="champ" bind:value={qui} maxlength="40" /></label>
    <div class="puces" role="group" aria-label="Choisir qui">
      {#each choix as p (p)}<button type="button" class="puce" aria-pressed={qui === p} onclick={() => (qui = qui === p ? '' : p)}>{p}</button>{/each}
    </div>
    <button type="submit" class="valider">{moment ? 'Enregistrer' : 'Ajouter'}</button>
    {#if moment}
      <div class="outils">
        <button type="button" class="puce" disabled={i <= 0} onclick={() => deplacer(-1)}>↑ Plus tôt</button>
        <button type="button" class="puce" disabled={i >= programme.length - 1} onclick={() => deplacer(1)}>↓ Plus tard</button>
        <span><Supprimer texte="Retirer" confirmer="Toucher encore pour retirer" onconfirme={() => { onchange(programme.filter((m) => m.id !== moment.id)); onfermer(); }} /></span>
      </div>
    {/if}
  </form>
</Volet>

<style>
  .outils { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .outils span { margin-left: auto; }
  .outils .puce:disabled { opacity: 0.3; }
</style>
