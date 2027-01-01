<script lang="ts">
  // La complétude de chaque projet de prière sur un mois : pourcentage, barre, fait sur cible.
  import type { Jour, Mois } from '@core/types.ts';
  import { projets } from '../magasin.svelte.ts';
  import { objectifs } from '../objectifs-ll.svelte.ts';
  import { completionDefi, completionTemps, joursPries, type Completion } from '../mois.ts';
  import { duree } from '../logique.ts';

  let { mois, nom, temps }: { mois: Mois; /** « janvier » */ nom: string; /** Le temps prié par jour, toutes sources. */ temps: Map<Jour, number> } = $props();

  interface LigneMois { id: string; href: string; nom: string; pct: number | null; detail: string }

  function ligneTemps(c: Completion): string {
    return c.cible ? `${duree(c.fait)} sur ${duree(c.cible)}` : `${duree(c.fait)} ce mois · pas de cible au mois`;
  }

  const lignes = $derived<LigneMois[]>([
    ...objectifs().flatMap((o) => {
      // Sans cible au mois, on dit le temps prié pendant l'objectif.
      const c = completionTemps(o, o.cible ? o.parJour : temps, mois);
      return c ? [{ id: o.id, href: '/priere/projets', nom: o.nom, pct: c.pct, detail: ligneTemps(c) }] : [];
    }),
    ...projets().flatMap((p) => {
      const c = completionDefi(p, mois);
      return c ? [{ id: p.id, href: `/priere/projet/${p.id}`, nom: p.nom, pct: c.pct, detail: `${joursPries(c.fait)} sur ${c.cible}` }] : [];
    })
  ]);
</script>

<h3 class="rubrique">Projets en {nom}</h3>
{#if lignes.length}
  <div class="carte liste filets">
    {#each lignes as l (l.id)}
      <a href={l.href} aria-label="{l.nom}, {nom} : {l.pct === null ? '' : `${l.pct} %, `}{l.detail}">
        <span class="tete"><span class="nom sf">{l.nom}</span><b>{l.pct === null ? '—' : `${l.pct} %`}</b></span>
        {#if l.pct !== null}<span class="barre" aria-hidden="true"><i style:width="{l.pct}%"></i></span>{/if}
        <span class="petit">{l.detail}</span>
      </a>
    {/each}
  </div>
{:else}
  <p class="discret">Aucun projet de prière en {nom}.</p>
{/if}

<style>
  h3 { flex: none; margin: 16px 0 8px; font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; }
  .liste { padding-top: 0 !important; padding-bottom: 0 !important; }
  a { display: block; padding: 12px 0; color: var(--encre); text-decoration: none; }
  .tete { display: flex; align-items: baseline; justify-content: space-between; gap: 14px; }
  .nom { min-width: 0; font-size: 20px; line-height: 1.25; overflow-wrap: anywhere; }
  b { font-family: var(--serif); font-weight: 500; font-size: 30px; line-height: 1; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .barre { display: block; height: 10px; margin: 8px 0 6px; border-radius: 5px; background: var(--trait); overflow: hidden; }
  .barre i { display: block; height: 100%; border-radius: 5px; background: var(--encre); }
  .petit { font-size: 13px; font-variant-numeric: tabular-nums; }
  p { margin: 0; }
</style>
