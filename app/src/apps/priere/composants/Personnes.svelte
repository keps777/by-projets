<script lang="ts">
  // « Des personnes » : ceux pour qui je prie, à toucher pour remercier.
  import { ajouterLigne, ajouterPersonne, ecrirePersonne, personnes, retirerLigne } from '../magasin.svelte.ts';
  import { aPorter } from '../logique.ts';
  import type { Personne } from '../logique.ts';

  let { mouvement, jour, posees }: { mouvement: string; jour: string; posees: Set<string> } = $props();

  let nom = $state('');
  const liste = $derived(aPorter(personnes()));
  const cle = (p: Personne) => `${mouvement}.p.${p.id}`;
  function toucher(p: Personne) {
    if (posees.has(cle(p))) { retirerLigne(cle(p), jour); return; }
    ajouterLigne({ cle: cle(p), texte: `Merci pour ${p.nom}` }, jour);
    if (!p.porte.includes(jour)) ecrirePersonne({ ...p, porte: [...p.porte, jour].slice(-90) });
  }
  function ajouter(e: Event) {
    e.preventDefault();
    ajouterPersonne(nom, 'Autres');
    nom = '';
  }
</script>

<div class="bloc">
  <p class="rubrique">Les tiens</p>
  {#if liste.length}
    <div class="puces">
      {#each liste as p (p.id)}<button type="button" class="puce" aria-pressed={posees.has(cle(p))} onclick={() => toucher(p)}>{p.nom}</button>{/each}
    </div>
  {/if}
  <form class="ajout" onsubmit={ajouter}>
    <input class="champ" aria-label="Ajouter une personne" placeholder="Ajouter un prénom" enterkeyhint="done" bind:value={nom} />
    <button type="submit" aria-label="Ajouter la personne">+</button>
  </form>
</div>

<style>
  .bloc { margin-top: 20px; }
  p { margin: 0 0 8px; }
  .puces { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
  .puce { min-height: 44px; }
</style>
