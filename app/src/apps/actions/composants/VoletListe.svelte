<script lang="ts">
  // La liste de préparation : libellé, précision, qui s'en charge, ajout et retrait. La ligne d'autorisation reste.
  import { nouvelId } from '@core/ids.ts';
  import Volet from '../../../ui/Volet.svelte';
  import { equipe } from '../logique.ts';
  import type { Action, Article } from '../modele.ts';
  import { changer, membres } from '../depot.ts';

  let { a, ouvert, onfermer }: { a: Action; ouvert: boolean; onfermer: () => void } = $props();
  let nouveau = $state('');
  const gens = $derived(equipe(a, membres()));
  const corriger = (id: string, p: Partial<Article>) => changer(a.id, (x) => ({ ...x, liste: x.liste.map((l) => (l.id === id ? { ...l, ...p } : l)) }));
  const retirer = (id: string) => changer(a.id, (x) => ({ ...x, liste: x.liste.filter((l) => l.id !== id) }));
  function ajouter() {
    const texte = nouveau.trim();
    if (!texte) return;
    changer(a.id, (x) => ({ ...x, liste: [...x.liste, { id: nouvelId(), texte, note: '', qui: null, fait: false }] }));
    nouveau = '';
  }
</script>

<Volet {ouvert} {onfermer} label="Modifier la liste">
  <div class="formulaire">
    <h2>La liste</h2>
    <form class="rangee" onsubmit={(e) => { e.preventDefault(); ajouter(); }}>
      <input class="champ grandit" bind:value={nouveau} aria-label="Nouvelle ligne" placeholder="Ajouter une ligne" autocomplete="off" maxlength="40" />
      <button type="submit" class="bouton" disabled={!nouveau.trim()}>Ajouter</button>
    </form>
    <ul>
      {#each a.liste as x (x.id)}
        <li>
          <input class="champ" value={x.texte} aria-label="Libellé" maxlength="40" onchange={(e) => { const t = e.currentTarget.value.trim(); if (t) corriger(x.id, { texte: t }); else e.currentTarget.value = x.texte; }} />
          <input class="champ" value={x.note} aria-label="Précision pour {x.texte}" placeholder="Précision" maxlength="50" onchange={(e) => corriger(x.id, { note: e.currentTarget.value.trim() })} />
          <div class="rangee">
            <select class="champ grandit" aria-label="Qui se charge de : {x.texte}" value={x.qui ?? ''} onchange={(e) => corriger(x.id, { qui: e.currentTarget.value || null })}>
              <option value="">Personne encore</option>
              {#each gens as g (g.id)}<option value={g.id}>{g.prenom}</option>{/each}
            </select>
            {#if !x.permission}<button type="button" class="lien gris" onclick={() => retirer(x.id)}>Retirer</button>{/if}
          </div>
        </li>
      {/each}
    </ul>
  </div>
</Volet>

<style>
  ul { list-style: none; margin: 0; padding: 0; }
  li { display: flex; flex-direction: column; gap: 8px; padding: 14px 0; border-top: 1px solid var(--trait); }
</style>
