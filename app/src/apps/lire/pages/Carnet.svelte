<script lang="ts">
  // Le carnet : toutes les notes de lecture, filtrables, et la relecture espacée.
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { normaliser } from '../../../data/catalogue-livres.ts';
  import FormNote from '../composants/FormNote.svelte';
  import Notes from '../composants/Notes.svelte';
  import { ajouterNoteLecture, lecture, titreDe } from '../depot.ts';
  import { aRelire, TYPES, type TypeNote } from '../logique.ts';
  import { onglets } from '../onglets.ts';

  const l = $derived(lecture());
  const dues = $derived(aRelire(l.notes, aujourdhui()).length + l.livres.filter((b) => b.fiche.synthese?.prochain && b.fiche.synthese.prochain <= aujourdhui()).length);
  const type = $derived((routeur.params.get('type') ?? '') as TypeNote | '');
  const livre = $derived(routeur.params.get('livre') ?? '');
  let q = $state('');
  const avecNotes = $derived([...new Set(l.notes.map((n) => n.livre).filter(Boolean) as string[])]);
  const visibles = $derived(l.notes.filter((n) => (!type || n.type === type) && (!livre || n.livre === livre) && (!q.trim() || normaliser(`${n.texte} ${titreDe(l, n.livre)}`).includes(normaliser(q)))));
  let noter = $state(false);
  let pour = $state('');
</script>

<Coque titre="Retiens." surtitre="Le carnet · {l.notes.length} {l.notes.length > 1 ? 'notes' : 'note'}" action={dues ? { label: `Relire ${dues} ${dues > 1 ? 'notes' : 'note'}`, onclick: () => routeur.aller('/lire/relire') } : null} onglets={onglets('carnet')}>
  <div class="puces" role="group" aria-label="Types de notes">
    <button type="button" class="puce" aria-pressed={!type} onclick={() => routeur.definir('type', null)}>Tout</button>
    {#each TYPES as t (t.id)}
      <button type="button" class="puce" aria-pressed={type === t.id} onclick={() => routeur.definir('type', type === t.id ? null : t.id)}>{t.pluriel}</button>
    {/each}
  </div>
  {#if l.notes.length}
    <div class="filtres">
      <input class="champ" type="search" bind:value={q} placeholder="Chercher" aria-label="Chercher dans les notes" />
      <select class="champ" value={livre} onchange={(e) => routeur.definir('livre', e.currentTarget.value || null)} aria-label="Livre">
        <option value="">Tous les livres</option>
        {#each avecNotes as id (id)}<option value={id}>{titreDe(l, id)}</option>{/each}
      </select>
    </div>
  {/if}
  <button type="button" class="lien" onclick={() => { pour = livre; noter = true; }}>Ajouter une note</button>
  <Notes {l} notes={visibles} />
  {#if !visibles.length}<p class="discret">{l.notes.length ? 'Aucune note ne correspond.' : 'Ce que tu gardes en lisant se retrouve ici, et te revient à relire.'}</p>{/if}

  <Volet ouvert={noter} onfermer={() => (noter = false)} label="Ajouter une note">
    <h2>Ajouter une note</h2>
    <select class="champ" bind:value={pour} aria-label="Livre de la note">
      <option value="">Note libre</option>
      {#each l.livres as b (b.id)}<option value={b.id}>{b.titre}</option>{/each}
    </select>
    <FormNote onenregistrer={(n) => { ajouterNoteLecture({ livre: pour || null, ...n }, aujourdhui()); noter = false; dire('Note gardée'); }} />
  </Volet>
</Coque>

<style>
  .filtres { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; margin-top: 14px; }
</style>
