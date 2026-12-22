<script lang="ts">
  // Une liste de notes : un toucher ouvre la note.
  import { jourCourt, nomDuType } from '../logique.ts';
  import { titreDe, type Lecture, type NoteVue } from '../depot.ts';
  import VoletNote from './VoletNote.svelte';

  let { l, notes, source = true }: { l: Lecture; notes: NoteVue[]; source?: boolean } = $props();
  let choisie = $state<string | null>(null);
  const note = $derived(l.notes.find((n) => n.id === choisie) ?? null);
</script>

<div class="filets">
  {#each notes as n (n.id)}
    <button type="button" class="rang" onclick={() => (choisie = n.id)}>
      <span class="gauche">
        <span class="rubrique">{nomDuType(n.type)}{n.vecu ? ' · vécu' : ''}</span>
        <span class="texte" class:citation={n.type === 'citation'}>{n.type === 'citation' ? `« ${n.texte.replace(/^«\s*|\s*»$/g, '')} »` : n.texte}</span>
        <span class="discret">{source ? `${titreDe(l, n.livre)}${n.page ? ', ' : ''}` : ''}{n.page ? `p. ${n.page}` : ''}{source || n.page ? ' · ' : ''}{jourCourt(n.jour)}</span>
      </span>
    </button>
  {/each}
</div>
<VoletNote {note} titre={titreDe(l, note?.livre)} onfermer={() => (choisie = null)} />

<style>
  .rang { align-items: flex-start; }
  .texte { font-family: var(--serif); font-size: 18px; line-height: 1.4; white-space: pre-wrap; overflow-wrap: anywhere; }
  .citation { font-style: italic; }
</style>
