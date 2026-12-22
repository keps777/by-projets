<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import ChoixPersonne from '../composants/ChoixPersonne.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import { ecrireEntree, entree, nouveau, supprimerEntree } from '../depot.ts';
  import { GENRES, type Genre } from '../modele.ts';

  const q = routeur.params;
  const ancienne = entree(q.get('id') ?? '');
  let genre = $state<Genre>(ancienne?.genre ?? GENRES.find((g) => g.id === q.get('genre'))?.id ?? 'besoin');
  let pour = $state(ancienne?.pour ?? q.get('pour'));
  let texte = $state(ancienne?.texte ?? '');

  function ranger() {
    if (!texte.trim()) return;
    ecrireEntree({ id: ancienne?.id ?? nouveau(), genre, texte, pour, jour: ancienne?.jour ?? aujourdhui() });
    routeur.retour('/donner/cahier');
  }
  function effacer() {
    if (ancienne) supprimerEntree(ancienne.id);
    routeur.retour('/donner/cahier');
  }
</script>

<div class="dn-sans-titre">
  <Coque titre="Écrire" retour="/donner/cahier" action={{ label: 'Ranger dans le cahier', onclick: ranger, desactive: !texte.trim() }}>
    <div class="dn-choix">
      {#each GENRES as g (g.id)}<button type="button" aria-pressed={genre === g.id} onclick={() => (genre = g.id)}>{g.nom}</button>{/each}
    </div>
    <div class="qui"><ChoixPersonne bind:choix={pour} facultatif /></div>
    <textarea aria-label="Ta note" maxlength="280" placeholder="Ce que tu as entendu…" bind:value={texte}></textarea>
    <p class="discret">Rien de délicat : ni santé, ni argent, ni confidence.</p>
    {#if ancienne}<Supprimer libelle="Supprimer cette note" confirmer={effacer} />{/if}
  </Coque>
</div>

<style>
  .qui { margin: 16px 0 14px; }
  textarea + p { margin-top: 10px; }
  textarea { display: block; width: 100%; box-sizing: border-box; height: 290px; resize: none; border: 1px solid var(--trait); border-radius: 18px; padding: 18px 22px; color: var(--encre); caret-color: var(--rouge); font-family: var(--serif); font-size: 26px; line-height: 44px; background: repeating-linear-gradient(180deg, transparent 0, transparent 43px, var(--trait) 43px, var(--trait) 44px) local, var(--carte-papier); background-position: 0 18px, 0 0; }
</style>
