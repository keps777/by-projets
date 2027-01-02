<script lang="ts">
  // Mes notes : tout ce que j'ai gardé, les plus récentes en tête, avec les photos.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { normaliser } from '../../../data/catalogue-livres.ts';
  import Notes from '../composants/Notes.svelte';
  import { lecture, titreDe } from '../depot.ts';
  import { onglets } from '../onglets.ts';

  const l = $derived(lecture());
  let q = $state('');
  const visibles = $derived(l.notes.filter((n) => !q.trim() || normaliser(`${n.texte} ${titreDe(l, n.livre)}`).includes(normaliser(q))));
</script>

<Coque titre="Mes notes" onglets={onglets('notes')} ruban={false} action={{ label: 'Noter', onclick: () => routeur.aller('/lire/noter') }}>
  {#if l.notes.length > 5}<input class="champ chercher" type="search" bind:value={q} placeholder="Chercher" aria-label="Chercher dans les notes" />{/if}
  {#if !l.notes.length}<p class="discret">Ce que tu notes en lisant, et tes photos de pages, se retrouvent ici.</p>{/if}
  <Notes {l} notes={visibles} />
  {#if l.notes.length && !visibles.length}<p class="discret">Aucune note ne correspond.</p>{/if}
</Coque>

<style>
  .chercher { margin-bottom: 14px; flex: none; }
</style>
