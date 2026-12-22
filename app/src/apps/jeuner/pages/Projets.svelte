<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { maintenantLocal } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { jourMois } from '../dates.ts';
  import { projets } from '../depot.ts';
  import { etat, ranger, trier, vecus } from '../logique.ts';
  import { FORMES, type Projet } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  const jour = $derived(maintenantLocal().jour);
  const r = $derived(ranger(projets(), jour));
  const premier = $derived(r.enCours[0]);
  const autres = $derived([...r.enCours.slice(1), ...r.exauces]);

  const prochainDe = (p: Projet) => trier(p.jeunes).find((j) => j.jour >= jour && !j.rompu);
  const forme = (p: Projet) => (p.forme === 'repas' ? 'Un repas' : FORMES[p.forme].nom);
  const detail = (p: Projet) => {
    if (p.exauce) return `Exaucée le ${jourMois(p.exauce.jour)} · merci`;
    const n = prochainDe(p);
    return n ? `prochain : ${n.jour === jour ? 'aujourd’hui' : jourMois(n.jour)}` : 'aucun jour prévu';
  };
  /** Points d'un petit sentier qui monte en lacets. */
  const points = (n: number) => Array.from({ length: n }, (_, i) => ({ x: n === 1 ? 195 : 44 + (i * 300) / (n - 1), y: 150 - (i * 108) / Math.max(1, n - 1) + (i % 2 ? 14 : -4) }));
</script>

<Coque titre="Pour quoi tu jeûnes" surtitre="Projets" onglets={onglets('projets')} action={{ label: 'Nouveau jeûne', onclick: () => routeur.aller('/jeuner/prevoir') }}>
  {#if !premier && !autres.length}
    <p class="discret">Rien encore. Un projet, c’est une intention et les jours que tu lui donnes : une paix à retrouver, une décision à prendre, quelqu’un à porter.</p>
  {/if}
  {#if premier}
    {@const dates = trier(premier.jeunes)}
    <a class="carte vedette" href="/jeuner/projet/{premier.id}">
      <svg viewBox="0 0 390 180" role="img" aria-label="Chemin de {dates.length} jours, {vecus(premier)} vécus">
        {#if dates.length > 1}<polyline points={points(dates.length).map((p) => `${p.x},${p.y}`).join(' ')} />{/if}
        {#each dates as j, i (j.id)}
          {@const p = points(dates.length)[i]}
          {@const e = etat(j, jour)}
          <circle cx={p.x} cy={p.y} r={e === 'auj' ? 10 : 7} class={e} />
        {/each}
      </svg>
      <span class="bas">
        <span class="nom">{premier.intention}</span>
        <span class="entre"><span>{forme(premier)} · {detail(premier)}</span><b>{vecus(premier)} sur {dates.length}</b></span>
      </span>
    </a>
  {/if}
  <div class="pile suite">
    {#each autres as p (p.id)}
      <a class="carte ligne" href="/jeuner/projet/{p.id}">
        <svg class="rond" viewBox="0 0 56 56" aria-hidden="true">
          {#if p.exauce}<circle cx="28" cy="28" r="25" class="plein" /><path d="M17 29l8 8 15-17" />
          {:else}<circle cx="28" cy="28" r="24" class="voie" />
            {#if vecus(p)}<circle cx="28" cy="28" r="24" class="part" pathLength="100" stroke-dasharray="{(vecus(p) / p.jeunes.length) * 100} 100" transform="rotate(-90 28 28)" />{/if}
          {/if}
        </svg>
        <span class="corps"><span class="nom petit">{p.intention}</span><span class="sous">{p.exauce ? detail(p) : `${vecus(p)} sur ${p.jeunes.length} · ${detail(p)}`}</span></span>
      </a>
    {/each}
  </div>
</Coque>

<style>
  .vedette { padding: 0; overflow: hidden; }
  .vedette svg { display: block; width: 100%; }
  polyline { fill: none; stroke: var(--gris); stroke-width: 2; stroke-dasharray: 1 7; stroke-linecap: round; stroke-linejoin: round; }
  .vedette circle { fill: var(--papier); stroke: var(--encre); stroke-width: 2; }
  .vedette circle.vecu { fill: var(--encre); }
  .vedette circle.auj { fill: var(--rouge); stroke: var(--papier); stroke-width: 3; }
  .bas { display: block; padding: 16px 20px 20px; border-top: 1px solid var(--trait); }
  .nom { display: block; font-family: var(--serif); font-size: 28px; font-weight: 500; overflow-wrap: anywhere; }
  .nom.petit { font-size: 21px; }
  .entre { display: flex; justify-content: space-between; gap: 10px; margin-top: 6px; font-size: 14px; color: var(--gris); }
  .entre b { color: var(--encre); white-space: nowrap; }
  .suite { margin-top: 12px; }
  .rond { width: 48px; height: 48px; flex: none; fill: none; }
  .rond .plein { fill: var(--encre); }
  .rond path { stroke: var(--papier); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
  .rond .voie { stroke: var(--trait); stroke-width: 4; }
  .rond .part { stroke: var(--encre); stroke-width: 4; }
</style>
