<script lang="ts">
  // Prévoir un jeûne : quatre questions, une par écran. L'étape est dans l'adresse (?p=) pour que « retour » recule.
  import Coque from '../../commun/Coque.svelte';
  import { maintenantLocal } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import AvecQui from '../composants/AvecQui.svelte';
  import ChoixForme from '../composants/ChoixForme.svelte';
  import { ajouterJours, jourCourt, jourLong, nomJour } from '../dates.ts';
  import { creerProjet, dejaPris, projets } from '../depot.ts';
  import { refus, serie } from '../logique.ts';
  import { DATES_MAX_SERIE, detailForme, nomForme, type Forme, type Projet, type Rythme } from '../modele.ts';

  const premierJeune = (() => !projets().length)();
  let intention = $state('');
  let forme = $state<Forme>('repas');
  let quoi = $state('');
  let quand = $state<'auj' | 'demain' | 'autre'>('demain');
  let autre = $state('');
  let rythme = $state<Rythme>('une');
  let fois = $state(4);
  let accompagne = $state(false);
  let avec = $state('');

  const m = $derived(maintenantLocal());
  const premier = $derived(quand === 'auj' ? m.jour : quand === 'demain' ? ajouterJours(m.jour, 1) : autre);
  const jours = $derived(premier ? serie(premier, rythme, fois) : []);
  const non = $derived(jours.length ? refus(dejaPris(), jours, m.jour, forme, m.minutes) : null);

  const pretes = $derived([!!intention.trim(), forme !== 'autre' || !!quoi.trim(), jours.length > 0 && !non, true]);
  /** On ne saute pas une question restée sans réponse (adresse tapée, retour du navigateur). */
  const etape = $derived.by(() => {
    const voulue = Math.min(4, Math.max(1, Number(routeur.params.get('p')) || 1));
    const manque = pretes.findIndex((x) => !x);
    return manque >= 0 ? Math.min(voulue, manque + 1) : voulue;
  });
  const pret = $derived(pretes[etape - 1]);

  const TITRES = ['Pour quoi veux-tu jeûner\u00a0?', 'De quoi veux-tu jeûner\u00a0?', 'Quand\u00a0?', 'C’est prêt\u00a0?'];
  const EXEMPLES = ['La sagesse', 'La paix', 'Quelqu’un que j’aime', 'Une décision à prendre'];
  const brouillon = $derived({ forme, quoi } as Projet);
  const dates = $derived(jours.map((d) => `${nomJour(d).slice(0, 3)}. ${jourCourt(d)}`).join(' · '));

  function continuer() {
    if (etape < 4) { routeur.aller(`/jeuner/prevoir?p=${etape + 1}`); return; }
    // Lu avant de créer : une fois le jeûne écrit, ses jours sont « pris » et l'étape se recalcule.
    const pas = etape - 1;
    const cible = `/jeuner/projet/${creerProjet({ intention, forme, quoi, avec: accompagne ? avec : '', jours })}`;
    // Referme les questions dans l'historique : « retour » depuis le jeûne ne doit pas y revenir.
    addEventListener('popstate', () => routeur.aller(cible, true), { once: true });
    history.go(-pas);
  }
</script>

<div class="prevoir">
  <Coque titre={TITRES[etape - 1]} surtitre={`Étape ${etape} sur 4`} retour="/jeuner"
    action={{ label: etape < 4 ? 'Continuer' : 'Prévoir ce jeûne', onclick: continuer, desactive: !pret }}>
    {#if etape === 1}
      {#if premierJeune}
        <p class="explication">Jeûner, c’est laisser quelque chose un moment, pour prier et écouter Dieu. Quatre questions, et c’est prêt.</p>
      {/if}
      <input class="intention" aria-label="Ton intention" placeholder="En quelques mots…" maxlength="80" bind:value={intention}
        onkeydown={(e) => e.key === 'Enter' && pret && continuer()} />
      <div class="exemples" role="group" aria-label="Exemples">
        {#each EXEMPLES as x (x)}<button type="button" class="puce" onclick={() => (intention = x)}>{x}</button>{/each}
      </div>
    {:else if etape === 2}
      <ChoixForme bind:forme bind:quoi />
    {:else if etape === 3}
      <div class="choix" role="group" aria-label="Quand">
        <button type="button" aria-pressed={quand === 'auj'} onclick={() => (quand = 'auj')}>Aujourd’hui</button>
        <button type="button" aria-pressed={quand === 'demain'} onclick={() => (quand = 'demain')}>Demain</button>
        <button type="button" aria-pressed={quand === 'autre'} onclick={() => (quand = 'autre')}>Autre jour</button>
      </div>
      {#if quand === 'autre'}<input type="date" class="champ jour" aria-label="Premier jour" min={m.jour} bind:value={autre} />{/if}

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
      {#if jours.length}<p class="discret dates">{dates}</p>{:else}<p class="discret dates">Choisis le premier jour.</p>{/if}
      {#if non}<p class="refus" role="alert">{non}</p>{/if}
    {:else}
      <dl class="carte">
        <dt>Pour</dt><dd class="serif">{intention.trim()}</dd>
        <dt>Jeûne</dt><dd>{nomForme(brouillon)} · {detailForme(brouillon)}</dd>
        <dt>{jours.length > 1 ? `${jours.length} jours` : 'Jour'}</dt><dd>{jours.length > 1 ? dates : jourLong(premier)}</dd>
      </dl>
      <AvecQui bind:avec bind:accompagne />
      <p class="discret note">Tu pourras tout changer ensuite, et ajouter des demandes précises.</p>
    {/if}
  </Coque>
</div>

<style>
  .prevoir :global(.coque > .defile > header h1) { font-size: clamp(30px, 8.2vw, 36px); }
  .explication { margin: 0 0 18px; font-size: 16px; line-height: 1.55; color: var(--gris); }
  .intention { box-sizing: border-box; width: 100%; padding: 8px 0 12px; background: transparent; border: 0; border-bottom: 1px solid var(--gris); border-radius: 0; color: var(--encre); font-family: var(--serif); font-size: 24px; }
  .jour { margin-top: 8px; }
  .note { margin: 14px 0 0; }
  .fois { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 10px; font-size: 15px; }
  .fois select { width: 90px; }
  .dates { margin: 10px 0 0; }
  dl { margin: 0; }
  dt { font-size: 11px; font-weight: 600; letter-spacing: 0.09em; text-transform: uppercase; color: var(--gris); margin-top: 12px; }
  dt:first-child { margin-top: 0; }
  dd { margin: 4px 0 0; line-height: 1.45; overflow-wrap: anywhere; }
  dd.serif { font-family: var(--serif); font-size: 24px; }
</style>
