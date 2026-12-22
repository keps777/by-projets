<script lang="ts">
  // Ajouter ou corriger un proche : un prénom ou un rôle, rien de sensible (spec §31).
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { ETAPES, type Etape, type Proche } from '../modele.ts';
  import { ajouterProche, ecrireProche, proche, retirerProche } from '../magasin.ts';

  let { ouvert, id = '', onfermer, onretire }: { ouvert: boolean; id?: string; onfermer: () => void; onretire?: () => void } = $props();
  let nom = $state(''), lien = $state(''), question = $state(''), intentions = $state('');
  let etape = $state<Etape | undefined>();
  let sur = $state(false);

  $effect(() => {
    if (!ouvert) return;
    untrack(() => {
      const p = id ? proche(id) : null;
      nom = p?.nom ?? ''; lien = p?.lien ?? ''; question = p?.question ?? ''; intentions = p?.intentions.join('\n') ?? ''; etape = p?.etape; sur = false;
    });
  });

  function valider(e: Event) {
    e.preventDefault();
    if (!nom.trim()) return;
    const p = proche(id || ajouterProche(nom, lien));
    if (p) ecrireProche({ ...(p as Proche), nom: nom.trim(), lien: lien.trim(), etape, question: question.trim(), intentions: [...new Set(intentions.split('\n').map((t) => t.trim()).filter(Boolean))] });
    onfermer();
  }
  function supprimer() {
    if (!sur) { sur = true; return; }
    onfermer();
    onretire?.();
    retirerProche(id);
  }
</script>

<Volet {ouvert} {onfermer} label={id ? 'Modifier ce proche' : 'Ajouter un proche'}>
  <form class="form" onsubmit={valider}>
    <h2>{id ? 'Modifier' : 'Un proche'}</h2>
    <label>Prénom ou rôle<input class="champ" bind:value={nom} placeholder="Un prénom, ou « Maman »" autocomplete="off" /></label>
    <label>Qui c’est pour toi (facultatif)<input class="champ" bind:value={lien} placeholder="Frère, cousine, grand-père…" autocomplete="off" /></label>
    <div class="puces" role="group" aria-label="Où en est ce proche (facultatif)">
      {#each ETAPES as x (x.id)}<button type="button" class="puce" aria-pressed={etape === x.id} onclick={() => (etape = etape === x.id ? undefined : x.id)}>{x.nom}</button>{/each}
    </div>
    {#if id}
      <label>Sa question<textarea class="champ" rows="2" bind:value={question}></textarea></label>
      <label>Ce que je demande pour ce proche (une ligne chacun)<textarea class="champ" rows="3" bind:value={intentions} placeholder={'Sa paix\nSa joie'}></textarea></label>
    {/if}
    <button type="submit" class="valider" disabled={!nom.trim()}>{id ? 'Enregistrer' : 'Ajouter'}</button>
    {#if id}<button type="button" class="lien gris" onclick={supprimer}>{sur ? 'Toucher encore : tout ce qui concerne ce proche sera effacé' : 'Retirer ce proche'}</button>{/if}
  </form>
</Volet>
