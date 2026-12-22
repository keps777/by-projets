<script lang="ts">
  // Le livre page par page : lu, noté, la prochaine page. Toucher une case montre ses notes.
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import type { Lecture, NoteVue } from '../depot.ts';
  import { casesDuLivre, type Case } from '../vues.ts';
  import Notes from './Notes.svelte';

  let { l, id, total, page, notes }: { l: Lecture; id: string; total: number; page: number; notes: NoteVue[] } = $props();
  const pagesNotees = $derived(notes.flatMap((n) => (n.page ? [n.page] : [])));
  const cases = $derived(casesDuLivre(total, page, pagesNotees));
  const nb = $derived(new Set(pagesNotees).size);
  let choisie = $state<Case | null>(null);
  const nom = (c: Case) => (c.de === c.a ? `Page ${c.de}` : `Pages ${c.de} à ${c.a}`);
</script>

<section class="bloc">
  <p class="rubrique">Le livre, page par page</p>
  <div class="grille" role="group" aria-label="Page {page} sur {total}, {nb} {nb > 1 ? 'pages notées' : 'page notée'}">
    {#each cases as c (c.de)}
      <button type="button" class={c.etat} class:notee={c.notees > 0} aria-label="{nom(c)}{c.notees ? ', notée' : ''}" onclick={() => (choisie = c)}></button>
    {/each}
  </div>
  <p class="legende"><span><b>■</b> {nb} {nb > 1 ? 'pages notées' : 'page notée'}</span><span>Touche une case</span></p>
</section>

<Volet ouvert={!!choisie} onfermer={() => (choisie = null)} label="Cette page">
  {#if choisie}
    <h2>{nom(choisie)}</h2>
    <Notes {l} notes={notes.filter((n) => n.page && n.page >= choisie!.de && n.page <= choisie!.a)} source={false} />
    <button type="button" class="l-valider" onclick={() => routeur.aller(`/lire/noter?livre=${id}&page=${choisie!.de}`)}>Noter à cette page</button>
  {/if}
</Volet>

<style>
  .grille { display: grid; grid-template-columns: repeat(11, minmax(0, 1fr)); gap: 5px; }
  button { height: 20px; padding: 0; border-radius: 3px; border: 1px solid var(--trait); background: none; }
  .lue { background: var(--trait); }
  .notee { background: var(--encre); border-color: var(--encre); }
  .ici { background: var(--rouge); border-color: var(--rouge); }
  .legende { display: flex; gap: 18px; margin: 8px 0 0; font-size: 12px; color: var(--gris); }
  b { color: var(--encre); }
</style>
