<script lang="ts">
  // Prêt à répondre : un secteur par question, un arc par cran gagné.
  import { QUESTIONS } from '../contenu/questions.ts';
  import { NIVEAU_PRET, niveau, pretes } from '../logique.ts';
  import { point, secteur } from '../geo.ts';
  import { BASE } from '../etat.svelte.ts';
  import type { Appris, QuestionId } from '../modele.ts';

  let { appris, ici }: { appris: Appris; ici: QuestionId | null } = $props();
  const total = $derived(pretes(appris, QUESTIONS.map((q) => q.id)));
  const ARCS = [[48, 69], [73, 94], [98, 119]];
  const COURTS: Record<QuestionId, string> = { fils: 'Fils', bible: 'Bible', trinite: 'Trinité', croix: 'Croix', prophete: 'Prophète', oeuvres: 'Œuvres' };
</script>

<div class="dessin">
  <svg viewBox="0 0 392 320" role="img" aria-label={`${total} réponses prêtes sur ${QUESTIONS.length}`}>
    {#each QUESTIONS as q, i (q.id)}
      {@const n = niveau(appris, q.id)}
      {#each ARCS as [ri, re], k (k)}
        <path d={secteur(196, 160, ri, re, i * 60 - 27, i * 60 + 27)} fill={k < n ? (n === NIVEAU_PRET ? 'var(--encre)' : 'var(--gris)') : 'var(--cadre)'} />
      {/each}
      {#if q.id === ici}
        {@const p = point(196, 160, (ARCS[n][0] + ARCS[n][1]) / 2, i * 60)}
        <circle cx={p[0]} cy={p[1]} r="7" fill="var(--rouge)" stroke="var(--papier)" stroke-width="2.5" />
      {/if}
    {/each}
    <text x="196" y="162" text-anchor="middle" font-size="42" style="font-family: var(--serif)">{total}<tspan font-size="20" style="fill: var(--gris)">/{QUESTIONS.length}</tspan></text>
    <text x="196" y="180" text-anchor="middle" font-size="11" style="fill: var(--gris)">prêtes</text>
  </svg>
  {#each QUESTIONS as q, i (q.id)}
    {@const p = point(196, 160, 142, i * 60)}
    <a class="pose nom" style:left={`${(p[0] / 392) * 100}%`} style:top={`${(p[1] / 320) * 100}%`} href={`${BASE}/exercice/${q.id}`} aria-label={`${q.court} : ${niveau(appris, q.id)} sur ${NIVEAU_PRET}, m’entraîner`}>{COURTS[q.id]}</a>
  {/each}
</div>

<style>
  .nom { display: flex; align-items: center; justify-content: center; min-width: 64px; min-height: 36px; font-size: 13px; font-weight: 600; text-decoration: none; }
</style>
