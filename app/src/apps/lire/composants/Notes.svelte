<script lang="ts">
  // Une liste de notes en cartes : un toucher ouvre la note.
  import { nomDuType, type TypeNote } from '../logique.ts';
  import { titreDe, type Lecture, type NoteVue } from '../depot.ts';
  import { jourCourt } from '../logique.ts';
  import { SIGNES } from '../signes.ts';
  import VoletNote from './VoletNote.svelte';

  let { l, notes, source = true }: { l: Lecture; notes: NoteVue[]; source?: boolean } = $props();
  let choisie = $state<string | null>(null);
  const note = $derived(l.notes.find((n) => n.id === choisie) ?? null);
  const citation = (t: string) => `« ${t.replace(/^«\s*|\s*»$/g, '')} »`;
  const sur = (n: NoteVue) => [source ? titreDe(l, n.livre) : nomDuType(n.type as TypeNote), n.page ? `p. ${n.page}` : '', jourCourt(n.jour), n.fil ?? '', n.vecu ? 'vécu' : ''].filter(Boolean).join(' · ');
</script>

<div class="l-pile">
  {#each notes as n (n.id)}
    <button type="button" class="l-carte note" onclick={() => (choisie = n.id)}>
      <span class="l-rond" aria-hidden="true">{SIGNES[n.type]}</span>
      <span class="l-corps">
        <span class="l-sur">{sur(n)}</span>
        <span class="l-titre texte">{n.type === 'citation' ? citation(n.texte) : n.texte}</span>
      </span>
    </button>
  {/each}
</div>
<VoletNote {l} {note} titre={titreDe(l, note?.livre)} onfermer={() => (choisie = null)} />

<style>
  .texte { display: -webkit-box; -webkit-line-clamp: 3; line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; white-space: pre-wrap; }
</style>
