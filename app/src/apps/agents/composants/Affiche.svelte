<script lang="ts">
  // L'affiche d'un épisode, dessinée par l'agent (spec §44) : son emblème, le titre, la date, un motif tiré de l'épisode.
  import { EMBLEMES } from '../emblemes.ts';
  import type { Agent, Episode } from '../modele.ts';
  import { dateCourte } from '../textes.ts';

  let { agent, episode, lecture = true }: { agent: Agent; episode: Episode; lecture?: boolean } = $props();
  // Un nombre stable tiré de l'identifiant : chaque épisode a son motif.
  const graine = $derived([...episode.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7));
  const angle = $derived((graine % 60) - 30);
  const motif = $derived(graine % 3);
  const mots = $derived.by(() => {
    const t = episode.titre.replace(/\s*·\s*[^·]*$/, '').trim() || episode.titre;
    const lignes: string[] = [];
    let cur = '';
    for (const m of t.split(/\s+/)) {
      if ((cur + ' ' + m).trim().length > 18 && cur) { lignes.push(cur); cur = m; } else cur = (cur + ' ' + m).trim();
    }
    if (cur) lignes.push(cur);
    return lignes.slice(0, 3);
  });
</script>

<svg class="affiche" viewBox="0 0 320 180" role="img" aria-label="Affiche : {episode.titre}, {agent.nom}, {dateCourte(episode.jour, true)}">
  <rect width="320" height="180" rx="16" fill="var(--fort-2)" />
  <g opacity="0.22" transform={`rotate(${angle} 250 70)`}>
    {#if motif === 0}
      {#each [40, 70, 100, 130, 160] as r (r)}<circle cx="250" cy="70" {r} fill="none" stroke="var(--sur-fort)" stroke-width="1.5" />{/each}
    {:else if motif === 1}
      {#each Array.from({ length: 12 }, (_, i) => i) as i (i)}<line x1="250" y1="70" x2={250 + 220 * Math.cos((i * Math.PI) / 6)} y2={70 + 220 * Math.sin((i * Math.PI) / 6)} stroke="var(--sur-fort)" stroke-width="1.5" />{/each}
    {:else}
      {#each Array.from({ length: 9 }, (_, i) => i) as i (i)}<rect x={150 + i * 22} y={-40 + (i % 3) * 30} width="14" height="260" fill="var(--sur-fort)" opacity={0.3 + (i % 3) * 0.2} />{/each}
    {/if}
  </g>
  <g transform="translate(232 26) scale(3.2)" opacity="0.9">
    <path d={EMBLEMES[agent.id]} fill="none" stroke="var(--sur-fort)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
  </g>
  <rect x="20" y="20" width="6" height="28" fill="var(--rouge-1)" />
  <text x="34" y="31" font-size="10" font-weight="700" letter-spacing="1.6" fill="var(--sur-fort)" opacity="0.75">{agent.nom.toUpperCase()} · {agent.theme.toUpperCase()}</text>
  <text x="34" y="46" font-size="10" fill="var(--sur-fort)" opacity="0.6">{dateCourte(episode.jour, true)}</text>
  {#each mots as l, i (i)}
    <text class="titre" x="20" y={98 + i * 26 - (mots.length - 1) * 8} font-size="24" fill="var(--sur-fort)">{l}</text>
  {/each}
  {#if lecture}
    <circle cx="280" cy="146" r="18" fill="var(--rouge-1)" />
    <path d="M274 137l15 9-15 9z" fill="var(--sur-rouge)" />
  {/if}
</svg>

<style>
  .affiche { display: block; width: 100%; height: auto; border-radius: 16px; }
  .affiche text { font-family: var(--sans); }
  .affiche .titre { font-family: var(--serif); font-weight: 500; letter-spacing: -0.01em; }
</style>
