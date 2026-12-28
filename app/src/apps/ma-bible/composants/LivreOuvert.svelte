<script lang="ts">
  // La scène : un gros livre ouvert. Les pages passent de droite (à découvrir) à gauche (lues) ; le ruban marque la page.
  import { TOTAL_CHAPITRES } from '../noyau/compteur.ts';

  let { lus, onclick }: { lus: number; onclick: () => void } = $props();
  const part = $derived(lus / TOTAL_CHAPITRES);
  const gauche = $derived(lus ? 1 + Math.max(1, Math.round(part * 7)) : 1);
  const droite = $derived(1 + Math.max(0, 7 - Math.round(part * 7)));
  const LIGNES = [0, 1, 2, 3, 4, 5];
  const n = (x: number) => x.toLocaleString('fr-CA');
  const aile = (sens: -1 | 1, epais: number) => {
    const x2 = 196 + sens * 170, haut = 214 - (epais - 1) * 7;
    return {
      x2, haut,
      tranches: Array.from({ length: epais }, (_, k) => { const y = 214 - k * 7; return { d: `M196 ${y}L${x2} ${y - 34}L${x2} ${y - 27}L196 ${y + 7}Z`, pair: k % 2 === 0 }; }),
      page: `M196 ${haut}C${196 + sens * 44} ${haut - 34} ${196 + sens * 112} ${haut - 52} ${x2} ${haut - 34}L${x2} ${haut - 138}C${196 + sens * 112} ${haut - 156} ${196 + sens * 44} ${haut - 138} 196 ${haut - 104}Z`,
      ligne: (i: number) => { const y = haut - 112 + i * 16; return `M${196 + sens * 16} ${y}C${196 + sens * 58} ${y - 22} ${196 + sens * 108} ${y - 30} ${196 + sens * 152} ${y - (i < 5 ? 20 : 22)}`; }
    };
  };
  const ailes = $derived([{ sens: -1, ...aile(-1, gauche) }, { sens: 1, ...aile(1, droite) }]);
</script>

<button type="button" class="ouvert" {onclick} aria-label={`Livre ouvert : ${n(lus)} chapitre${lus > 1 ? 's' : ''} lu${lus > 1 ? 's' : ''}, ${n(TOTAL_CHAPITRES - lus)} à découvrir`}>
  <svg class="scene" viewBox="0 0 392 290" aria-hidden="true">
    <ellipse cx="196" cy="236" rx="188" ry="30" fill="var(--sol)" />
    {#each ailes as a (a.sens)}
      {#each a.tranches as t, i (i)}<path d={t.d} fill={t.pair ? 'var(--arete)' : 'var(--moyen-1)'} stroke="var(--r-bord)" />{/each}
      <path d={a.page} fill="#f4f4f1" stroke="#8d8d91" />
      {#each LIGNES as i (i)}<path d={a.ligne(i)} fill="none" stroke={a.sens > 0 && i === 1 ? 'var(--rouge-1)' : '#b9b9bc'} stroke-width={a.sens > 0 && i === 1 ? 5 : 3} stroke-linecap="round" />{/each}
    {/each}
    <path d="M196 110V232" stroke="#8d8d91" stroke-width="2" />
    <path d="M204 176L224 170V258L214 246L204 264Z" fill="var(--rouge-1)" stroke="var(--rouge-3)" />
    <text x="54" y="262" class="grand">{n(lus)}</text><text x="54" y="281" class="petit">{lus > 1 ? 'chapitres lus' : 'chapitre lu'}</text>
    <text x="338" y="262" class="grand doux">{n(TOTAL_CHAPITRES - lus)}</text><text x="338" y="281" class="petit">à découvrir</text>
  </svg>
</button>

<style>
  .ouvert { display: block; width: 100%; padding: 0; background: none; border: 0; }
  .scene { margin-bottom: 8px; overflow: visible; }
  text { text-anchor: middle; font-family: var(--sans); }
  .grand { font-family: var(--serif); font-size: 32px; fill: var(--encre); }
  .grand.doux, .petit { fill: var(--gris); }
  .petit { font-size: 13px; }
</style>
