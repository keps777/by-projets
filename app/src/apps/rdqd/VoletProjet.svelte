<script lang="ts">
  // Nouveau projet : un livre ou un thème, avec un rythme (spec §21).
  import { LIVRES } from '@core/bible.ts';
  import { nouvelId } from '@core/ids.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { dire } from '../../ui/toast.svelte.ts';
  import Volet from '../../ui/Volet.svelte';
  import { apresJoursOuvres } from './suite.ts';
  import { enregistrerProjet } from './etat.svelte.ts';
  import { jourMois } from './dates.ts';

  let { ouvert, onfermer }: { ouvert: boolean; onfermer: () => void } = $props();

  let genre = $state<'livre' | 'theme'>('livre');
  let livre = $state(43);
  let theme = $state('');
  let chapitres = $state(1);
  let rencontres = $state(20);

  const fin = $derived(apresJoursOuvres(aujourdhui(), genre === 'livre' ? Math.ceil(LIVRES[livre].chapitres / chapitres) : rencontres));
  const annee = $derived(fin.slice(0, 4));

  function creer() {
    const nom = genre === 'livre' ? LIVRES[livre].nom : theme.trim();
    if (!nom) return;
    enregistrerProjet({ id: nouvelId(), genre, nom, livre: genre === 'livre' ? livre : null, rythme: genre === 'livre' ? chapitres : rencontres, cree: aujourdhui(), suspendu: false });
    dire(`Projet « ${nom} » créé`);
    theme = '';
    onfermer();
  }
</script>

<Volet {ouvert} {onfermer} label="Nouveau projet">
  <h2>Nouveau projet</h2>
  <div class="ligne">
    <button type="button" class="puce" aria-pressed={genre === 'livre'} onclick={() => (genre = 'livre')}>Un livre</button>
    <button type="button" class="puce" aria-pressed={genre === 'theme'} onclick={() => (genre = 'theme')}>Un thème</button>
  </div>
  {#if genre === 'livre'}
    <label class="rubrique" for="rdqd-projet-livre">Livre</label>
    <select id="rdqd-projet-livre" class="champ" value={String(livre)} onchange={(e) => (livre = Number(e.currentTarget.value))}>
      {#each LIVRES as x, i (x.nom)}<option value={String(i)}>{x.nom}</option>{/each}
    </select>
    <p class="rubrique">Chapitres par rencontre</p>
    <div class="ligne">{#each [1, 2, 3, 5] as n (n)}<button type="button" class="puce" aria-pressed={chapitres === n} onclick={() => (chapitres = n)}>{n}</button>{/each}</div>
  {:else}
    <label class="rubrique" for="rdqd-projet-theme">Thème</label>
    <input id="rdqd-projet-theme" class="champ" bind:value={theme} placeholder="La grâce, la prière…" autocomplete="off" />
    <p class="rubrique">Nombre de rencontres</p>
    <div class="ligne">{#each [10, 20, 30, 60] as n (n)}<button type="button" class="puce" aria-pressed={rencontres === n} onclick={() => (rencontres = n)}>{n}</button>{/each}</div>
  {/if}
  <p class="bilan">Du lundi au vendredi, tu termines le {jourMois(fin)} {annee}.</p>
  <button type="button" class="creer" disabled={genre === 'theme' && !theme.trim()} onclick={creer}>Créer le projet</button>
</Volet>

<style>
  h2 { font-size: 28px; }
  .ligne { display: flex; flex-wrap: wrap; gap: 8px; }
  .ligne .puce { min-height: 44px; min-width: 56px; }
  .bilan { font-family: var(--serif); font-size: 18px; }
  .creer { flex: none; min-height: 54px; border: 0; border-radius: 16px; background: var(--encre); color: var(--papier); font-size: 16px; font-weight: 600; }
  .creer:disabled { opacity: 0.35; }
</style>
