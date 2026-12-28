<script lang="ts">
  // La ronde : ce qu'on porte au centre, les personnes autour.
  import { initiale } from '../logique.ts';
  import type { Personne } from '../modele.ts';

  let { personnes, n, legende, attendues, liees, prier, ajouter }: {
    personnes: Personne[]; n: number; legende: string;
    /** Les personnes du jour (point rouge) et celles que les sujets concernent (un trait). */
    attendues: string[]; liees: string[]; prier: () => void; ajouter: () => void;
  } = $props();

  const PLACES = [[308, 62], [344, 210], [162, 282], [48, 204], [62, 66], [262, 278]] as const;
  const vues = $derived([...personnes].sort((a, b) => Number(attendues.includes(b.id)) - Number(attendues.includes(a.id)) || Number(liees.includes(b.id)) - Number(liees.includes(a.id))).slice(0, PLACES.length));
  const pos = (x: number, y: number) => `left:${((x - 32) / 392) * 100}%; top:${((y - 26) / 330) * 100}%`;
</script>

<div class="ronde">
  <svg viewBox="0 0 392 330" aria-hidden="true">
    <circle cx="196" cy="165" r="96" fill="none" stroke="var(--trait)" stroke-width="1.5" />
    <circle class="tourne" cx="196" cy="165" r="142" fill="none" stroke="var(--moyen)" stroke-width="2" stroke-dasharray="1 10" stroke-linecap="round" />
    {#each vues as p, i (p.id)}{#if liees.includes(p.id)}<path d="M196 165L{PLACES[i][0]} {PLACES[i][1]}" stroke="var(--moyen)" stroke-width="2" />{/if}{/each}
  </svg>
  <button type="button" class="coeur" onclick={prier} aria-label={n ? `Préparer la prière : ${n} ${legende}` : 'Préparer la prière'}>
    {#if n}<b>{n}</b><span>{legende}</span>{:else}<span class="seul">Prier</span>{/if}
  </button>
  {#each vues as p, i (p.id)}
    <a class="qui" class:attendue={attendues.includes(p.id)} style={pos(PLACES[i][0], PLACES[i][1])} href="/ensemble/personne/{p.id}">
      <span class="rond" aria-hidden="true">{initiale(p.nom)}</span><span class="nom">{p.nom}</span>
    </a>
  {/each}
  {#if vues.length < PLACES.length}
    <button type="button" class="qui plus" style={pos(PLACES[vues.length][0], PLACES[vues.length][1])} onclick={ajouter} aria-label="Ajouter quelqu’un à la ronde">
      <span class="rond" aria-hidden="true">+</span>
    </button>
  {/if}
</div>

<style>
  .ronde { position: relative; width: 100%; max-width: 392px; aspect-ratio: 392 / 330; margin: 0 auto; flex: none; }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .tourne { transform-origin: 196px 165px; animation: tourne 90s linear infinite; }
  @keyframes tourne { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .tourne { animation: none; } }
  .coeur { position: absolute; left: 32.65%; top: 29.4%; width: 34.7%; aspect-ratio: 1; border-radius: 50%; border: 0; padding: 0; background: var(--encre); color: var(--papier); box-shadow: 0 0 0 8px var(--papier), 0 0 0 9px var(--moyen); display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .coeur b { font-family: var(--serif); font-weight: 500; font-size: 56px; line-height: 0.95; }
  .coeur span { font-size: 13px; font-weight: 600; margin-top: 4px; padding: 0 10px; line-height: 1.2; }
  .coeur .seul { font-family: var(--serif); font-weight: 500; font-size: 34px; }
  .qui { position: absolute; width: 16.3%; min-width: 58px; display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 0; background: none; border: 0; text-decoration: none; color: var(--encre); }
  .rond { width: 52px; height: 52px; box-sizing: border-box; border-radius: 26px; display: flex; align-items: center; justify-content: center; background: var(--cadre); border: 2px solid var(--encre); font-family: var(--serif); font-weight: 500; font-size: 23px; }
  .attendue .rond::after { content: ''; position: absolute; top: -2px; right: 6px; width: 15px; height: 15px; box-sizing: border-box; border-radius: 8px; background: var(--rouge); border: 3px solid var(--papier); }
  .nom { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 600; background: var(--papier); padding: 0 4px; }
  .plus .rond { border: 1.5px dashed var(--moyen); background: var(--papier); color: var(--gris); }
</style>
