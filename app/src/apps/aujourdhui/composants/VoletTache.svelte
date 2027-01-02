<script lang="ts">
  // Une activité ouverte : d'où viennent ses points, ses réglages, son temps.
  import type { Jour } from '@core/types.ts';
  import Volet from '../../../ui/Volet.svelte';
  import { lancerBloc, pauseBloc, remettreAFaire, reprendreBloc, terminerBloc } from '../../../data/actions/blocs.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import Crans from './Crans.svelte';
  import { ajouterTemps, choisir, cocher, retirerTemps, sourcesPossibles, type Activite } from '../depot.ts';
  import { DEFAUT, DIFFICULTES, PRIORITES, dureeDite, frequence, heureDite } from '../logique.ts';

  let { a, jour, onfermer }: { a: Activite | null; jour: Jour; onfermer: () => void } = $props();
  let autre = $state('');
  function ajouter(min: number) {
    if (!a || !(min > 0)) return;
    ajouterTemps(a, jour, Math.min(1440, Math.round(min)) * 60);
    autre = '';
  }
  function aller(href: string) { onfermer(); routeur.aller(href); }
</script>

<Volet ouvert={!!a} {onfermer} label={a?.titre ?? 'Tâche'}>
  {#if a}
    <div class="signet volet">
      <h2>{a.titre}</h2>
      <p class="discret">{heureDite(a.debut)} à {heureDite(a.fin)} · {dureeDite(a.temps)} sur {dureeDite(a.prevu)}</p>

      <dl class="compte" aria-label="Détail des points">
        <div><dt>Priorité</dt><dd>{a.points.priorite}</dd></div>
        <div><dt>Difficulté</dt><dd>{a.points.difficulte}</dd></div>
        <div><dt>{frequence(a.regle).nom}</dt><dd>{a.points.frequence}</dd></div>
        <div><dt>Heure</dt><dd>{a.points.heure}</dd></div>
        <div class="total"><dt>Points</dt><dd>{a.points.total}</dd></div>
      </dl>

      <Crans titre="Priorité" crans={PRIORITES} valeur={a.choix.priorite ?? DEFAUT} onchoisir={(id) => choisir(a!.tacheId, { priorite: id })} />
      <Crans titre="Difficulté" crans={DIFFICULTES} valeur={a.choix.difficulte ?? DEFAUT} onchoisir={(id) => choisir(a!.tacheId, { difficulte: id })} />

      <label class="etiquette">Temps repris de
        <select class="champ" value={a.choix.source ?? ''} onchange={(e) => choisir(a!.tacheId, { source: e.currentTarget.value || undefined })}>
          <option value="">Automatique{a.choix.source ? '' : a.application ? ` (${a.application.nom})` : a.projetId ? ' (son projet)' : ' (aucune)'}</option>
          <option value="aucune">Aucune application</option>
          {#each sourcesPossibles() as s (s.code)}<option value={s.code}>{s.nom}</option>{/each}
        </select>
      </label>

      <p class="etiquette">Ajouter du temps à la main</p>
      <div class="rangee">
        {#each [15, 30, 60] as m (m)}<button type="button" class="puce" onclick={() => ajouter(m)}>+{dureeDite(m * 60)}</button>{/each}
        <input class="champ court" inputmode="numeric" placeholder="min" aria-label="Autre durée en minutes" bind:value={autre} />
        <button type="button" class="puce" onclick={() => ajouter(Number(autre))}>Ajouter</button>
      </div>
      {#if a.manuel}<button type="button" class="lien gris" onclick={() => retirerTemps(a!)}>Retirer les {dureeDite(a.manuel)} ajoutées à la main</button>{/if}

      <div class="actions">
        {#if a.application}
          <button type="button" class="contour" onclick={() => aller(a!.application!.href)}>Ouvrir {a.application.nom}</button>
        {:else if a.enCours}
          <button type="button" class="contour" onclick={() => pauseBloc(a!.occId)}>Mettre en pause</button>
        {:else if a.enPause}
          <button type="button" class="contour" onclick={() => reprendreBloc(a!.occId)}>Reprendre le chrono</button>
        {:else if !a.coche}
          <button type="button" class="contour" onclick={() => lancerBloc(a!.occId)}>Lancer le chrono</button>
        {/if}
        {#if a.coche}
          <button type="button" class="contour" onclick={() => remettreAFaire(a!.occId)}>Remettre à faire</button>
        {:else if a.enCours || a.enPause}
          <button type="button" class="plein" onclick={() => { terminerBloc(a!.occId); onfermer(); }}>Terminer</button>
        {:else if !a.fait}
          <button type="button" class="plein" onclick={() => { cocher(a!); onfermer(); }}>C’est fait{a.temps ? '' : ` (compte ${dureeDite(a.prevu)})`}</button>
        {/if}
      </div>
      <button type="button" class="lien gris" onclick={() => aller(`/tache/${a!.tacheId}?occ=${a!.occId}`)}>Modifier l’heure ou supprimer</button>
    </div>
  {/if}
</Volet>

<style>
  .volet { display: flex; flex-direction: column; gap: 12px; background: none; }
  h2 { margin: 0; font-size: 26px; line-height: 1.15; overflow-wrap: anywhere; }
  p { margin: 0; }
  .compte { margin: 0; border: 1px solid var(--trait); border-radius: 14px; padding: 4px 14px; }
  .compte div { display: flex; justify-content: space-between; padding: 7px 0; font-size: 14px; }
  .compte div + div { border-top: 1px solid var(--trait); }
  .compte dt { color: var(--gris); }
  .compte dd { margin: 0; font-variant-numeric: tabular-nums; }
  .compte .total dt { color: var(--encre); font-weight: 700; }
  .compte .total dd { font-family: var(--serif); font-size: 22px; line-height: 1; }
  .etiquette { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; color: var(--gris); }
  .etiquette select { font-weight: 400; min-height: 48px; }
  .rangee { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .signet .rangee .court { width: 76px; min-height: 40px; padding: 8px 10px; }
  .actions { display: flex; flex-direction: column; gap: 8px; margin-top: 4px; }
  .actions button { min-height: 52px; border-radius: 16px; border: 1px solid var(--encre); font: 600 16px var(--sans); }
  .contour { background: none; color: var(--encre); }
  .plein { background: var(--encre); color: var(--papier); }
  .lien { align-self: center; }
</style>
