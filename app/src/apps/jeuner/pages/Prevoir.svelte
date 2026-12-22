<script lang="ts">
  // Prévoir un jeûne, ou modifier l'intention, la forme et les compagnons d'un projet.
  import Coque from '../../commun/Coque.svelte';
  import { maintenantLocal } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { ajouterJours, jourCourt, nomJour } from '../dates.ts';
  import { creerProjet, joursPris, modifierProjet, projet } from '../depot.ts';
  import { arc } from '../geometrie.ts';
  import { refus, serie } from '../logique.ts';
  import { DATES_MAX_SERIE, FORMES, type Forme, type Rythme } from '../modele.ts';

  let { id = '' }: { id?: string } = $props();

  const jour = $derived(maintenantLocal().jour);
  // Valeurs de départ, prises une seule fois.
  const initial = (() => (id ? projet(id) : null))();
  let intention = $state(initial?.intention ?? '');
  let forme = $state<Forme>(initial?.forme ?? '15h');
  let quand = $state<'auj' | 'demain' | 'autre'>('demain');
  let autre = $state('');
  let rythme = $state<Rythme>('une');
  let fois = $state(4);
  let accompagne = $state(!!initial?.avec);
  let avec = $state(initial?.avec ?? '');

  const premier = $derived(quand === 'auj' ? jour : quand === 'demain' ? ajouterJours(jour, 1) : autre);
  const jours = $derived(premier ? serie(premier, rythme, fois) : []);
  const non = $derived(!id && jours.length ? refus(joursPris(), jours, jour) : null);
  const pret = $derived(!!intention.trim() && (!!id || (jours.length > 0 && !non)));

  const TRACES: Record<Forme, [number, number]> = { repas: [0.5, 0.58], '15h': [0, 0.75], '18h': [0, 1] };
  const reperes = [[6, 0], [9, 0.25], [12, 0.5], [15, 0.75], [18, 1]];
  const lieu = (t: number) => ({ x: 196 - 136 * Math.cos(Math.PI * t), y: 188 - 136 * Math.sin(Math.PI * t) });

  function enregistrer() {
    const qui = accompagne ? avec : '';
    if (id) {
      modifierProjet(id, { intention: intention.trim(), forme, avec: qui.trim() });
      routeur.retour(`/jeuner/projet/${id}`);
    } else {
      routeur.aller(`/jeuner/projet/${creerProjet(intention, forme, qui, jours)}`, true);
    }
  }
</script>

<div class="prevoir">
<Coque titre={id ? 'Modifier ce jeûne' : 'Pour quoi jeûnes-tu\u00a0?'} retour={id ? `/jeuner/projet/${id}` : '/jeuner/projets'}
  action={{ label: id ? 'Enregistrer' : 'Prévoir ce jeûne', onclick: enregistrer, desactive: !pret }}>
  <input class="intention" aria-label="Ton intention" placeholder="La paix, la sagesse, quelqu’un…" maxlength="80" bind:value={intention} />

  <div class="cadran">
    <svg viewBox="0 0 392 200" aria-hidden="true">
      <path class="voie" d={arc(0, 1, 196, 188, 170)} />
      <path class="choisie" d={arc(TRACES[forme][0], TRACES[forme][1], 196, 188, 170)} />
      {#each reperes as [h, t] (h)}
        {@const p = lieu(t)}
        <text x={p.x} y={p.y + 4}>{h} h</text>
      {/each}
    </svg>
    <div class="grand" aria-live="polite"><span>{FORMES[forme].grand}</span><small>{FORMES[forme].detail}</small></div>
  </div>
  <div class="choix" role="group" aria-label="Forme">
    {#each Object.entries(FORMES) as [cle, f] (cle)}<button type="button" aria-pressed={forme === cle} onclick={() => (forme = cle as Forme)}>{f.nom}</button>{/each}
  </div>

  {#if !id}
    <p class="rubrique etiq">Quand</p>
    <div class="choix" role="group" aria-label="Quand">
      <button type="button" aria-pressed={quand === 'auj'} onclick={() => (quand = 'auj')}>Aujourd’hui</button>
      <button type="button" aria-pressed={quand === 'demain'} onclick={() => (quand = 'demain')}>Demain</button>
      <button type="button" aria-pressed={quand === 'autre'} onclick={() => (quand = 'autre')}>Autre jour</button>
    </div>
    {#if quand === 'autre'}<input type="date" class="champ jour" aria-label="Premier jour" min={jour} bind:value={autre} />{/if}

    <p class="rubrique etiq">Combien de fois</p>
    <div class="choix" role="group" aria-label="Combien de fois">
      <button type="button" aria-pressed={rythme === 'une'} onclick={() => (rythme = 'une')}>Une fois</button>
      <button type="button" aria-pressed={rythme === 'semaine'} onclick={() => (rythme = 'semaine')}>Chaque semaine</button>
      <button type="button" aria-pressed={rythme === 'mois'} onclick={() => (rythme = 'mois')}>Chaque mois</button>
    </div>
    {#if rythme !== 'une'}
      <label class="fois">Nombre de jours
        <select class="champ" bind:value={fois}>
          {#each Array.from({ length: DATES_MAX_SERIE - 1 }, (_, i) => i + 2) as n (n)}<option value={n}>{n}</option>{/each}
        </select>
      </label>
    {/if}
    {#if jours.length}<p class="discret dates">{jours.map((d) => `${nomJour(d).slice(0, 3)}. ${jourCourt(d)}`).join(' · ')}</p>{/if}
    {#if non}<p class="refus" role="alert">{non}</p>{/if}
  {/if}

  <p class="rubrique etiq">Avec qui</p>
  <div class="choix deux" role="group" aria-label="Avec qui">
    <button type="button" aria-pressed={!accompagne} onclick={() => (accompagne = false)}>Seul avec Dieu</button>
    <button type="button" aria-pressed={accompagne} onclick={() => (accompagne = true)}>Avec d’autres</button>
  </div>
  {#if accompagne}<input class="champ jour" aria-label="Prénoms" placeholder="Leurs prénoms" maxlength="60" bind:value={avec} />{/if}

  <p class="prudence">Tu peux rompre à tout moment. Arrête si tu te sens mal. Malade, enceinte ou sous traitement : vois d’abord un médecin.</p>
</Coque>
</div>

<style>
  .prevoir :global(.coque > .defile > header) { padding-right: 0; }
  .prevoir :global(.coque > .defile > header h1) { font-size: clamp(30px, 8.2vw, 36px); }
  .intention { box-sizing: border-box; width: 100%; padding: 8px 0 12px; background: transparent; border: 0; border-bottom: 1px solid var(--gris); border-radius: 0; color: var(--encre); font-family: var(--serif); font-size: 24px; }
  .cadran { position: relative; margin: 18px 0 14px; }
  svg { display: block; width: 100%; }
  .voie { fill: none; stroke: var(--trait); stroke-width: 22; }
  .choisie { fill: none; stroke: var(--encre); stroke-width: 22; }
  text { font-size: 13px; fill: var(--gris); text-anchor: middle; }
  .grand { position: absolute; left: 0; right: 0; bottom: 4px; display: flex; flex-direction: column; align-items: center; }
  .grand span { font-family: var(--serif); font-size: 48px; line-height: 1; }
  .grand small { font-size: 13px; color: var(--gris); margin-top: 6px; }
  .jour { margin-top: 8px; }
  .fois { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 10px; font-size: 15px; }
  .fois select { width: 90px; }
  .dates { margin: 10px 0 0; }
</style>
