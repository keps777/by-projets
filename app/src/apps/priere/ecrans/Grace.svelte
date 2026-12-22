<script lang="ts">
  // Une grâce, vite : une phrase, un point de plus dans le ciel.
  import { ajouterJours } from '@core/dates.ts';
  import Nu from '../composants/Nu.svelte';
  import Ciel from '../composants/Ciel.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { ajouterLigne, meditation, personnes, psaumes } from '../magasin.svelte.ts';
  import { graces } from '../annee.ts';
  import { phraseAvance, phraseLibre, pluriel } from '../logique.ts';

  let texte = $state('');
  let genre = $state<'jour' | 'personne' | 'avance'>('jour');
  let depose = $state(false);
  const jour = $derived(aujourdhui());
  const n = $derived(graces(psaumes(), jour.slice(0, 4)));
  const gens = $derived(personnes());
  const medite = $derived(meditation(ajouterJours(jour, -1)));

  function deposer() {
    const phrase = genre === 'avance' ? phraseAvance(texte) : phraseLibre(texte);
    if (!phrase) return;
    ajouterLigne(phrase);
    texte = '';
    depose = true;
  }
</script>

{#snippet pied()}
  <button type="button" class="noir" disabled={!texte.trim()} onclick={deposer}>Déposer</button>
{/snippet}

<Nu fermer={() => routeur.retour('/priere')} {pied}>
  <h1 class="sr">Une grâce</h1>
  <Ciel {n} taille={300} r0={40} fantome={160} rouge={depose} etiquette="Ton ciel de grâces" />
  <p class="compte" aria-live="polite">{depose ? `Déposée. Ta ${n === 1 ? '1re' : `${n}e`} grâce.` : n ? `${pluriel(n, 'grâce')}. Et la suivante ?` : 'La première grâce ?'}</p>
  <textarea aria-label="Ta grâce" placeholder="Merci pour…" enterkeyhint="done" bind:value={texte} oninput={() => (depose = false)}
    onkeydown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); deposer(); } }}></textarea>
  <div class="puces">
    <button type="button" class="puce" aria-pressed={genre === 'jour'} onclick={() => (genre = 'jour')}>Aujourd’hui</button>
    <button type="button" class="puce" aria-pressed={genre === 'personne'} onclick={() => (genre = 'personne')}>Une personne</button>
    <button type="button" class="puce" aria-pressed={genre === 'avance'} onclick={() => (genre = 'avance')}>D’avance</button>
  </div>
  {#if genre === 'personne'}
    <div class="puces gens">
      {#each gens as p (p.id)}<button type="button" class="puce" aria-pressed={texte === p.nom} onclick={() => (texte = p.nom)}>{p.nom}</button>{:else}<span class="petit">Écris son prénom ; tu pourras l’ajouter dans le Cahier.</span>{/each}
    </div>
  {/if}
  {#if medite}
    <button type="button" class="carte rangee medite pousse" onclick={() => { texte = medite.texte; genre = 'jour'; }}>
      <span class="corps"><span class="petit">De ta méditation · {medite.ref}</span><span class="serif">{medite.texte}</span></span><span aria-hidden="true">+</span>
    </button>
  {/if}
</Nu>

<style>
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .compte { margin: 4px 0 0; text-align: center; font-size: 13px; color: var(--gris); }
  textarea { margin-top: 18px; height: 96px; flex: none; resize: none; border: 0; border-bottom: 1px solid var(--moyen); outline: none; background: transparent; color: var(--encre); font-family: var(--serif); font-size: 32px; line-height: 1.2; padding: 0; }
  .puces { margin-top: 18px; flex: none; }
  .gens { margin-top: 10px; }
  .medite { margin-top: auto; }
  .corps { flex: 1; min-width: 0; }
  .corps .serif { display: block; font-size: 19px; margin-top: 3px; overflow-wrap: anywhere; }
</style>
