<script lang="ts">
  import Volet from '../../../ui/Volet.svelte';
  import Oter from './Oter.svelte';
  import type { Disciple, Note } from '../modele.ts';
  import { garderNote, nouveau, oterNote } from '../depot.svelte.ts';

  let { ouvert, note = null, disciple = null, disciples, auj, onfermer }: {
    ouvert: boolean; note?: Note | null; disciple?: string | null; disciples: Disciple[]; auj: string; onfermer: () => void;
  } = $props();

  let qui = $state(''), jour = $state(''), texte = $state('');
  let etait = false;
  $effect(() => {
    if (ouvert && !etait) { qui = note?.disciple ?? disciple ?? disciples[0]?.id ?? ''; jour = note?.jour ?? auj; texte = note?.texte ?? ''; }
    etait = ouvert;
  });

  function garder(e: SubmitEvent): void {
    e.preventDefault();
    if (!qui || !texte.trim()) return;
    garderNote({ id: note?.id ?? nouveau(), disciple: qui, jour: jour || auj, texte: texte.trim() });
    onfermer();
  }
</script>

<Volet {ouvert} {onfermer} label="Note privée">
  <form class="forme" onsubmit={garder}>
    <h2>Note privée</h2>
    <div class="deux">
      <label>Sur
        <select class="champ" bind:value={qui}>
          {#each disciples as d (d.id)}<option value={d.id}>{d.prenom}</option>{/each}
        </select>
      </label>
      <label>Jour<input type="date" class="champ" bind:value={jour} /></label>
    </div>
    <label>Note<textarea class="champ" rows="4" bind:value={texte}></textarea></label>
    <button type="submit" class="valider" disabled={!qui || !texte.trim()}>Garder</button>
    {#if note}<Oter label="Supprimer la note" onoter={() => { oterNote(note!.id); onfermer(); }} />{/if}
  </form>
</Volet>
