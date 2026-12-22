<script lang="ts">
  // Les sujets en attente dans un parcours : remercier d'avance (action de grâce) ou les porter (attente).
  import { ajouterLigne, ajouterSujet, ecrireSujet, retirerLigne, sujets } from '../magasin.svelte.ts';
  import { aPorter, basculerPorte, depuis, ouverts, type Sujet } from '../logique.ts';

  let { mouvement, jour, posees, remercier }: { mouvement: string; jour: string; posees: Set<string>; remercier: boolean } = $props();

  let texte = $state('');
  const liste = $derived(aPorter(ouverts(sujets())));
  const cle = (s: Sujet) => `${mouvement}.s.${s.id}`;
  const coche = (s: Sujet) => (remercier ? posees.has(cle(s)) : s.porte.includes(jour));
  function toucher(s: Sujet) {
    if (!remercier) { ecrireSujet(basculerPorte(s, jour)); return; }
    if (posees.has(cle(s))) { retirerLigne(cle(s), jour); return; }
    ajouterLigne({ cle: cle(s), texte: `Merci d’avance : ${s.texte}` }, jour);
    if (!s.porte.includes(jour)) ecrireSujet(basculerPorte(s, jour));
  }
  function ajouter(e: Event) {
    e.preventDefault();
    ajouterSujet(texte);
    texte = '';
  }
</script>

<div class="bloc">
  <p class="rubrique">Tu attends encore</p>
  {#if liste.length}
    <ul class="liste filets">
      {#each liste as s (s.id)}
        <li>
          <span><span class="t">{s.texte}</span><span class="d">{depuis(s.cree, jour)}</span></span>
          <button type="button" class="coche" aria-label={`${remercier ? 'Remercier d’avance' : 'J’ai prié'} : ${s.texte}`} aria-pressed={coche(s)} onclick={() => toucher(s)}>{coche(s) ? '✓' : '+'}</button>
        </li>
      {/each}
    </ul>
  {/if}
  <form class="ajout" onsubmit={ajouter}>
    <input class="champ" aria-label="Nouveau sujet de prière" placeholder="Nouveau sujet" enterkeyhint="done" bind:value={texte} />
    <button type="submit" aria-label="Ajouter le sujet">+</button>
  </form>
</div>

<style>
  .bloc { margin-top: 20px; }
  p { margin: 0 0 8px; }
  ul { margin-bottom: 10px; }
  li { display: flex; align-items: center; gap: 12px; padding: 8px 0; }
  li > span { flex: 1; min-width: 0; display: flex; flex-direction: column; overflow-wrap: anywhere; }
  .t { font-family: var(--serif); font-size: 19px; line-height: 1.3; }
  .d { font-size: 13px; color: var(--gris); }
</style>
