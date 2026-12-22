<script lang="ts">
  // Nouveau projet : un livre pris sur l'étagère, ou un thème, à un rythme ; la date de fin suit (spec §21).
  import { LIVRES } from '@core/bible.ts';
  import { nouvelId } from '@core/ids.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { dire } from '../../ui/toast.svelte.ts';
  import Volet from '../../ui/Volet.svelte';
  import { apresJoursOuvres } from './suite.ts';
  import { enregistrerProjet } from './etat.svelte.ts';
  import { jourSemaineMois } from './dates.ts';

  let { ouvert, onfermer }: { ouvert: boolean; onfermer: () => void } = $props();

  let genre = $state<'livre' | 'theme'>('livre');
  let livre = $state(43);
  let theme = $state('');
  let chapitres = $state(1);
  let rencontres = $state(20);

  const nb = $derived(genre === 'livre' ? Math.ceil(LIVRES[livre].chapitres / chapitres) : rencontres);
  const fin = $derived(apresJoursOuvres(aujourdhui(), nb));
  const annee = $derived(fin.slice(0, 4) === aujourdhui().slice(0, 4) ? '' : ` ${fin.slice(0, 4)}`);

  // Le livre choisi reste au milieu de l'étagère.
  let rayon = $state<HTMLElement>();
  $effect(() => {
    void livre;
    const el = rayon?.children[livre] as HTMLElement | undefined;
    if (rayon && el) rayon.scrollLeft = el.offsetLeft - (rayon.clientWidth - el.offsetWidth) / 2;
  });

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
  <div class="genres">
    <button type="button" aria-pressed={genre === 'livre'} onclick={() => (genre = 'livre')}>Un livre</button>
    <button type="button" aria-pressed={genre === 'theme'} onclick={() => (genre = 'theme')}>Un thème</button>
  </div>
  {#if genre === 'livre'}
    <div>
      <div class="etagere" bind:this={rayon}>
        {#each LIVRES as x, i (x.nom)}
          <button type="button" class="dos" style:height={`${i === livre ? 160 : 108 + ((i * 7) % 5) * 7}px`} aria-pressed={i === livre} aria-label={x.nom} onclick={() => (livre = i)}><span>{x.nom}</span></button>
        {/each}
      </div>
      <div class="planche"></div>
    </div>
    <label class="liste">Tous les livres
      <select aria-label="Livre" value={String(livre)} onchange={(e) => (livre = Number(e.currentTarget.value))}>
        {#each LIVRES as x, i (x.nom)}<option value={String(i)}>{x.nom}</option>{/each}
      </select>
    </label>
    <p class="intitule">Chapitres par rencontre</p>
    <div class="nombres">{#each [1, 2, 3, 5] as n (n)}<button type="button" aria-pressed={chapitres === n} onclick={() => (chapitres = n)}>{n}</button>{/each}</div>
  {:else}
    <label class="intitule" for="rdqd-projet-theme">Thème</label>
    <input id="rdqd-projet-theme" class="champ" bind:value={theme} placeholder="La grâce, la prière…" autocomplete="off" />
    <p class="intitule">Nombre de rencontres</p>
    <div class="nombres">{#each [10, 20, 30, 60] as n (n)}<button type="button" aria-pressed={rencontres === n} onclick={() => (rencontres = n)}>{n}</button>{/each}</div>
  {/if}
  <p class="bilan"><small>{nb} rencontre{nb > 1 ? 's' : ''}, du lundi au vendredi · tu termines le</small><span>{jourSemaineMois(fin)}{annee}</span></p>
  <button type="button" class="creer" disabled={genre === 'theme' && !theme.trim()} onclick={creer}>Créer le projet</button>
</Volet>

<style>
  h2 { font-size: 30px; flex: none; }
  .genres { flex: none; display: flex; gap: 4px; padding: 4px; border-radius: 16px; background: var(--papier); }
  .genres button { flex: 1; min-height: 44px; border: 0; border-radius: 12px; background: none; font-size: 15px; font-weight: 600; color: var(--gris); }
  .genres button[aria-pressed='true'] { background: var(--encre); color: var(--papier); }
  .etagere { display: flex; align-items: flex-end; gap: 5px; height: 178px; overflow-x: auto; overflow-y: hidden; position: relative; scrollbar-width: none; }
  .dos { position: relative; flex: none; width: 44px; padding: 0; box-sizing: border-box; border: 1px solid var(--moyen); border-radius: 5px 5px 2px 2px; background: var(--cadre); color: var(--gris); display: flex; align-items: center; justify-content: center; }
  .dos span { writing-mode: vertical-rl; transform: rotate(180deg); font-family: var(--serif); font-size: 15px; white-space: nowrap; overflow: hidden; max-height: 92%; }
  .dos[aria-pressed='true'] { width: 74px; background: var(--page); color: var(--page-encre); border-color: var(--encre); }
  .dos[aria-pressed='true'] span { font-size: 21px; }
  .dos[aria-pressed='true']::after { content: ''; position: absolute; right: 9px; top: -1px; width: 12px; height: 30px; background: var(--rouge); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 74%, 0 100%); }
  .planche { height: 6px; background: var(--moyen); border-radius: 1px; }
  .liste { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 13px; color: var(--gris); }
  .liste select { min-height: 44px; max-width: 60%; background: none; border: 0; border-bottom: 1px solid var(--trait); color: var(--encre); font-size: 16px; }
  .intitule { font-size: 13px; color: var(--gris); }
  .nombres { flex: none; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
  .nombres button { min-height: 52px; border-radius: 26px; border: 1px solid var(--trait); background: none; font-family: var(--serif); font-size: 22px; color: var(--encre); }
  .nombres button[aria-pressed='true'] { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .bilan { display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; }
  .bilan small { font-size: 13px; color: var(--gris); }
  .bilan span { font-family: var(--serif); font-size: 32px; line-height: 1.15; }
  .creer { flex: none; min-height: 58px; border: 0; border-radius: 16px; background: var(--encre); color: var(--papier); font-size: 16px; font-weight: 600; }
  .creer:disabled { opacity: 0.35; }
</style>
