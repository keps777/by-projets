<script lang="ts">
  // Le programme de la rencontre : toucher un moment le modifie (spec §43).
  import VoletMoment from './VoletMoment.svelte';
  import { GENRES, type Moment } from '../modele.ts';

  let { programme, prenoms, onchange, onpartager }: {
    programme: Moment[]; prenoms: string[]; onchange: (p: Moment[]) => void; onpartager: () => void;
  } = $props();

  let ouvert = $state<{ moment: Moment | null } | null>(null);
</script>

<ol class="filets" aria-label="Programme">
  {#each programme as m, i (m.id)}
    <li>
      <button type="button" class="a-rang" onclick={() => (ouvert = { moment: m })}>
        <span class="rang-n" aria-hidden="true">{i + 1}</span>
        <span class="corps"><b>{m.titre || GENRES[m.genre]}</b>{#if m.passage}<small>{m.passage}</small>{:else if m.genre === 'parole'}<small>Choisir le passage</small>{/if}</span>
        <span class="a-fin" class:vide={!m.qui}>{m.qui || 'Qui ?'}</span>
      </button>
    </li>
  {/each}
</ol>
<div class="a-liens">
  <button type="button" class="lien" onclick={() => (ouvert = { moment: null })}>Ajouter un moment</button>
  {#if programme.length}<button type="button" class="lien" onclick={onpartager}>Envoyer qui fait quoi</button>{/if}
</div>

{#if ouvert}
  <VoletMoment moment={ouvert.moment} {programme} {prenoms} {onchange} onfermer={() => (ouvert = null)} />
{/if}

<style>
  ol { list-style: none; margin: 0; padding: 0; }
  .rang-n { flex: none; width: 22px; font-family: var(--serif); font-size: 18px; color: var(--gris); }
  .vide { opacity: 0.55; }
</style>
