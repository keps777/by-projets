<script lang="ts">
  // Quelqu'un que je porte : son prénom, son cercle, ce que je demande pour lui.
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { ajouterPersonne, ecrirePersonne, personnes, retirerPersonne } from '../magasin.svelte.ts';
  import { CERCLES } from '../modele.ts';

  let { id, fermer, fait }: { id: string | null; fermer: () => void; fait?: (id: string) => void } = $props();
  let nom = $state(''), cercle = $state<string>('Famille'), pour = $state(''), sur = $state(false);

  $effect(() => {
    const cible = id;
    if (!cible) return;
    untrack(() => {
      const p = personnes().find((x) => x.id === cible);
      nom = p?.nom ?? ''; cercle = p?.cercle ?? 'Famille'; pour = p?.pour ?? ''; sur = false;
    });
  });

  function garder(e: Event) {
    e.preventDefault();
    if (!nom.trim()) return;
    const p = personnes().find((x) => x.id === id);
    if (p) { ecrirePersonne({ ...p, nom: nom.trim(), cercle, pour: pour.trim() }); fait?.(p.id); }
    else { const n = ajouterPersonne(nom, cercle, pour); if (n) fait?.(n.id); }
    fermer();
  }
</script>

<Volet ouvert={!!id} onfermer={fermer} label={id === 'nouveau' ? 'Ajouter quelqu’un' : 'Modifier la personne'}>
  <form onsubmit={garder}>
    <h2 class="serif-titre">{id === 'nouveau' ? 'Quelqu’un' : nom}</h2>
    <input class="ligne-ecrite" aria-label="Prénom" placeholder="Prénom…" autocomplete="off" bind:value={nom} />
    <div class="puces">{#each CERCLES as c (c)}<button type="button" class="puce" aria-pressed={cercle === c} onclick={() => (cercle = c)}>{c}</button>{/each}</div>
    <input class="champ" aria-label="Ce que je demande" placeholder="Ce que je demande" enterkeyhint="done" bind:value={pour} />
    <button type="submit" class="noir" disabled={!nom.trim()}>{id === 'nouveau' ? 'Ajouter' : 'Enregistrer'}</button>
    {#if id && id !== 'nouveau'}
      <button type="button" class="lien gris" onclick={() => { if (!sur) { sur = true; return; } retirerPersonne(id); fermer(); }}>{sur ? 'Toucher encore pour supprimer' : 'Supprimer cette personne'}</button>
    {/if}
  </form>
</Volet>

<style>
  form { display: flex; flex-direction: column; gap: 14px; }
  h2 { margin: 0; font-size: 30px; }
</style>
