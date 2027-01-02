<script lang="ts">
  // Une note ouverte : son texte, sa page, ses photos ; la corriger ou la supprimer.
  import Volet from '../../../ui/Volet.svelte';
  import { majNote, retirerNote, type NoteVue } from '../depot.ts';
  import { jourCourt } from '../logique.ts';
  import Photos from './Photos.svelte';

  let { note, titre, onfermer }: { note: NoteVue; titre: string; onfermer: () => void } = $props();
  // svelte-ignore state_referenced_locally
  let texte = $state(note.texte), page = $state(note.page ? String(note.page) : ''), photos = $state([...(note.photos ?? [])]);
  let occupe = $state(false), sur = $state(false);
  const vide = $derived(!texte.trim() && !photos.length);

  function enregistrer() {
    const n = parseInt(page, 10);
    majNote(note, { texte: texte.trim(), page: n > 0 ? n : null, photos: $state.snapshot(photos) });
    onfermer();
  }
</script>

<Volet ouvert {onfermer} label="La note">
  <div class="champs">
    <p class="discret">{titre} · {jourCourt(note.jour)}</p>
    <textarea class="champ" rows="4" bind:value={texte} aria-label="Texte de la note"></textarea>
    <label>Page <input class="champ" inputmode="numeric" bind:value={page} aria-label="Page de la note" /></label>
    <Photos bind:ids={photos} bind:occupe />
    <button type="button" class="l-valider" disabled={vide || occupe} onclick={enregistrer}>Enregistrer</button>
    <button type="button" class="lien gris" onclick={() => { if (!sur) { sur = true; return; } retirerNote(note.id); onfermer(); }}>{sur ? 'Toucher encore pour supprimer' : 'Supprimer la note'}</button>
  </div>
</Volet>
