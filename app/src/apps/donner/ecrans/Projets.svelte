<script lang="ts">
  import { ecartJours } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Dessin from '../composants/Dessin.svelte';
  import { dateCourte } from '../dates.ts';
  import { projets } from '../depot.ts';
  import { avancement } from '../logique.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  // Les plus proches d'abord ; sans date à la fin ; passés après les à venir.
  const rang = (j: string | null) => (!j ? '1' : j >= auj ? `0${j}` : `2${j}`);
  const liste = $derived(projets().sort((a, b) => rang(a.jour).localeCompare(rang(b.jour))));
  const dans = (j: string) => { const e = ecartJours(auj, j); return e === 0 ? 'Aujourd’hui' : e === 1 ? 'Demain' : `Dans ${e} jours`; };
</script>

<Coque titre="Ce que tu prépares" surtitre="Projets" onglets={onglets('projets')} action={{ label: 'Nouveau projet', onclick: () => routeur.aller('/donner/projet/nouveau') }}>
  <div class="dn-pile">
    {#each liste as p (p.id)}
      {@const a = avancement(p)}
      <a class="dn-carte" href={`/donner/projet/${p.id}`}>
        <Dessin {p} />
        <span class="pied">
          <span class="dn-corps">
            <span class="serif-titre nom">{p.titre}</span>
            <span class="dn-sous">{[p.pour, p.jour ? dateCourte(p.jour) : ''].filter(Boolean).join(' · ')}</span>
          </span>
          {#if a.total}<span class="compte serif-titre">{a.fait}<small>&nbsp;/ {a.total}</small></span>{/if}
        </span>
        {#if p.jour && p.jour >= auj && ecartJours(auj, p.jour) <= 7}
          <span class="bientot"><i aria-hidden="true"></i>{dans(p.jour)}</span>
        {/if}
      </a>
    {:else}
      <p class="dn-vide">Une table à dresser, des manteaux à réunir, un serviteur à soutenir : crée ton premier projet.</p>
    {/each}
  </div>
</Coque>

<style>
  .pied { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; margin-top: 12px; }
  .nom { display: block; font-size: 24px; }
  .compte { font-size: 28px; white-space: nowrap; }
  .compte small { font-size: 18px; color: var(--gris); }
  .bientot { display: flex; align-items: center; gap: 8px; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--trait); font-size: 13px; font-weight: 600; }
  .bientot i { width: 9px; height: 9px; border-radius: 50%; background: var(--rouge); }
</style>
