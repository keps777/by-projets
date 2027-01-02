<script lang="ts">
  // Des notes en cartes, avec leurs photos : un toucher ouvre la note.
  import { titreDe, type Lecture, type NoteVue } from '../depot.ts';
  import { jourCourt } from '../logique.ts';
  import Vignette from './Vignette.svelte';
  import VoletNote from './VoletNote.svelte';

  let { l, notes, source = true }: { l: Lecture; notes: NoteVue[]; source?: boolean } = $props();
  let choisie = $state<string | null>(null);
  const note = $derived(l.notes.find((n) => n.id === choisie) ?? null);
  const sur = (n: NoteVue) => [source && n.livre ? titreDe(l, n.livre) : '', n.page ? `p. ${n.page}` : '', jourCourt(n.jour)].filter(Boolean).join(' · ');
</script>

<div class="l-pile">
  {#each notes as n (n.id)}
    <button type="button" class="l-carte note" onclick={() => (choisie = n.id)}>
      <span class="l-corps">
        <span class="l-sur">{sur(n)}</span>
        {#if n.texte}<span class="l-titre texte">{n.texte}</span>{/if}
        {#if n.photos?.length}<span class="photos">{#each n.photos.slice(0, 3) as id (id)}<Vignette {id} />{/each}{#if n.photos.length > 3}<span class="plus">+{n.photos.length - 3}</span>{/if}</span>{/if}
      </span>
    </button>
  {/each}
</div>
{#if note}{#key note.id}<VoletNote {note} titre={titreDe(l, note.livre)} onfermer={() => (choisie = null)} />{/key}{/if}

<style>
  .texte { display: -webkit-box; -webkit-line-clamp: 3; line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; white-space: pre-wrap; }
  .photos { display: flex; gap: 8px; margin-top: 6px; align-items: center; }
  .plus { color: var(--gris); font-size: 14px; }
</style>
