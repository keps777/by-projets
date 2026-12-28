<script lang="ts">
  // Les 66 livres en dos de reliure, sur trois étagères : chaque dos se remplit avec les chapitres lus.
  import { LIVRES } from '@core/bible.ts';

  let { livres, ici, choisi, onchoisir }: { livres: { lus: number; fois: number }[]; ici: number; choisi: number; onchoisir: (l: number) => void } = $props();

  const RANGS = [{ de: 0, a: 22, nom: 'Genèse → Cantique' }, { de: 22, a: 39, nom: 'Ésaïe → Malachie' }, { de: 39, a: 66, nom: 'Matthieu → Apocalypse' }];
  const hauteur = (l: number) => 56 + Math.min(LIVRES[l].chapitres, 60) * 0.55;
  const rangs = RANGS.map((r, i) => {
    const larg = Math.min(16.6, 378 / (r.a - r.de));
    return { ...r, base: 100 + i * 122, dos: Array.from({ length: r.a - r.de }, (_, k) => { const l = r.de + k; return { l, x: 6 + k * larg, w: larg - 2, h: hauteur(l), larg }; }) };
  });
  const teinte = (nom: 'fort' | 'doux' | 'rouge') => [`var(--${nom}-1)`, `var(--${nom}-2)`, `var(--${nom}-3)`];
  const dire = (l: number) => `${LIVRES[l].nom} : ${livres[l].lus} chapitre${livres[l].lus > 1 ? 's' : ''} lu${livres[l].lus > 1 ? 's' : ''} sur ${LIVRES[l].chapitres}${l === ici ? ', tu es ici' : ''}`;
</script>

<svg class="scene" viewBox="0 0 392 368" role="group" aria-label="Les 66 livres de la Bible">
  {#each rangs as r (r.nom)}
    {#each r.dos as d (d.l)}
      {@const x = livres[d.l]}
      {@const plein = x.lus / LIVRES[d.l].chapitres}
      {@const haut = r.base - d.h}
      {@const rempli = d.l === ici ? d.h : x.lus ? Math.max(6, d.h * plein) : 0}
      {@const c = teinte(d.l === ici ? 'rouge' : 'fort')}
      <g role="button" tabindex="0" class:choisi={d.l === choisi} aria-label={dire(d.l)} aria-pressed={d.l === choisi}
        onclick={() => onchoisir(d.l)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onchoisir(d.l); } }}>
        <g transform={d.l === choisi ? 'translate(0 -6)' : undefined}>
          <rect x={d.x} y={haut} width={d.w} height={d.h} fill="var(--doux-1)" stroke="var(--arete)" stroke-width="0.6" />
          <path d={`M${d.x + d.w} ${haut}l4 -4v${d.h}l-4 4z`} fill="var(--doux-3)" />
          <path d={`M${d.x} ${haut}l4 -4h${d.w}l-4 4z`} fill={rempli >= d.h ? c[1] : 'var(--doux-2)'} />
          {#if rempli}
            <rect x={d.x} y={r.base - rempli} width={d.w} height={rempli} fill={c[0]} />
            <path d={`M${d.x + d.w} ${r.base - rempli}l4 -4v${rempli}l-4 4z`} fill={c[2]} />
          {/if}
          {#if x.fois > 1}<circle cx={d.x + d.w / 2 + 1} cy={haut - 10} r="3" fill="var(--encre)" />{/if}
        </g>
        <rect x={d.x} y={haut - 8} width={d.larg} height={d.h + 8} fill="transparent" />
      </g>
    {/each}
    <rect x="0" y={r.base} width="392" height="9" fill="var(--doux-2)" />
    <text x="6" y={r.base + 18}>{r.nom}</text>
  {/each}
</svg>

<style>
  .scene { overflow: visible; }
  g[role='button'] { cursor: pointer; outline: none; }
  g[role='button']:focus-visible rect:first-of-type { stroke: var(--encre); stroke-width: 2; }
  .choisi rect:first-of-type { stroke: var(--encre); stroke-width: 1.4; }
  text { font-family: var(--sans); font-size: 11px; fill: var(--gris); }
</style>
