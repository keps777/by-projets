<script lang="ts">
  // Corriger une note : texte, type, page, fil, « je l'ai vécu », suppression.
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { majNote, retirerNote, type Lecture, type NoteVue } from '../depot.ts';
  import { jourCourt } from '../logique.ts';
  import { filsDe } from '../vues.ts';
  import FormNote from './FormNote.svelte';

  let { l, note, titre, onfermer }: { l: Lecture; note: NoteVue | null; titre: string; onfermer: () => void } = $props();
  let sur = $state(false);
  $effect(() => { void note?.id; sur = false; });
</script>

<Volet ouvert={!!note} {onfermer} label="La note">
  {#if note}
    <h2>La note</h2>
    <p class="discret">{titre}{note.page ? `, p. ${note.page}` : ''} · {jourCourt(note.jour)}</p>
    {#key note.id}
      <FormNote type={note.type} texte={note.texte} page={note.page} fil={note.fil ?? ''} fils={filsDe(l.notes).map((f) => f.nom)} onenregistrer={(n) => { majNote(note, n); onfermer(); }} />
    {/key}
    {#if note.type === 'vivre'}
      <button type="button" class="lien" onclick={() => { majNote(note, { vecu: note.vecu ? null : aujourdhui() }); onfermer(); }}>
        {note.vecu ? `Vécu le ${jourCourt(note.vecu)} · annuler` : 'Je l’ai vécu'}
      </button>
    {/if}
    <button type="button" class="lien gris" onclick={() => { if (!sur) { sur = true; return; } retirerNote(note.id); onfermer(); }}>{sur ? 'Toucher encore pour supprimer' : 'Supprimer la note'}</button>
  {/if}
</Volet>
