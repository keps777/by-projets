<script lang="ts">
  import Volet from '../../../ui/Volet.svelte';
  import Oter from './Oter.svelte';
  import { PAS, type Lecon } from '../modele.ts';
  import { garderLecon, nouveau, oterLecon } from '../depot.svelte.ts';
  import { lirePassage } from '../passage.ts';

  let { ouvert, lecon = null, pas = 0, onfermer, ongarde }: { ouvert: boolean; lecon?: Lecon | null; pas?: number; onfermer: () => void; ongarde?: (l: Lecon) => void } = $props();

  let titre = $state(''), rang = $state(0), passage = $state(''), minutes = $state<number | null>(45), question = $state('');
  let etait = false;
  $effect(() => {
    if (ouvert && !etait) {
      titre = lecon?.titre ?? ''; rang = lecon?.pas ?? pas; passage = lecon?.passage ?? ''; minutes = lecon?.minutes ?? 45; question = lecon?.question ?? '';
    }
    etait = ouvert;
  });

  function garder(e: SubmitEvent): void {
    e.preventDefault();
    if (!titre.trim()) return;
    const l: Lecon = { id: lecon?.id ?? nouveau(), pas: Number(rang), titre: titre.trim(), passage: passage.trim(), minutes: Math.max(5, Number(minutes) || 45), question: question.trim() };
    garderLecon(l);
    onfermer();
    ongarde?.(l);
  }
</script>

<Volet {ouvert} {onfermer} label={lecon ? 'Modifier la leçon' : 'Nouvelle leçon'}>
  <form class="forme" onsubmit={garder}>
    <h2>{lecon ? 'La leçon' : 'Nouvelle leçon'}</h2>
    <label>Titre<input class="champ" bind:value={titre} autocomplete="off" /></label>
    <div class="deux">
      <label>Pas
        <select class="champ" bind:value={rang}>
          {#each PAS as nom, i (nom)}<option value={i}>{nom}</option>{/each}
        </select>
      </label>
      <label>Durée (min)<input type="number" min="5" inputmode="numeric" class="champ" bind:value={minutes} /></label>
    </div>
    <label>Passage (ex. Jean 15:1-8)<input class="champ" bind:value={passage} autocomplete="off" /></label>
    {#if passage.trim() && !lirePassage(passage)}<p class="discret">Passage non reconnu : son texte ne sera pas affiché.</p>{/if}
    <label>Question à poser<input class="champ" bind:value={question} autocomplete="off" /></label>
    <button type="submit" class="valider" disabled={!titre.trim()}>{lecon ? 'Enregistrer' : 'Ajouter'}</button>
    {#if lecon}<Oter label="Supprimer la leçon" onoter={() => { oterLecon(lecon!.id); onfermer(); }} />{/if}
  </form>
</Volet>
