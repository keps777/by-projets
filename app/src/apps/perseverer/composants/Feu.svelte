<script lang="ts">
  // Le feu de la communion (spec §35) : ceux qui sont là autour, ceux sans nouvelles à l'écart, en rouge.
  import Jeton from './Jeton.svelte';
  import { placer, type Siege } from '../feu.ts';
  import { initiale } from '../dates.ts';
  import { phrase, type Etat } from '../logique.ts';

  let { etats, choisi = null, onchoisir }: { etats: Etat[]; choisi?: string | null; onchoisir: (id: string) => void } = $props();

  const plan = $derived(placer(etats, choisi));
  const TONS = ['moyen', 'doux', 'fort'] as const;
  const rang = $derived(new Map([...etats].sort((a, b) => a.frere.ajoute.localeCompare(b.frere.ajoute) || a.frere.prenom.localeCompare(b.frere.prenom, 'fr')).map((e, i) => [e.frere.id, i])));
  const chemins = ['M296 250Q330 272 344 290', 'M64 250Q42 268 36 286', 'M252 270Q272 292 284 300'];
  const coupe = (t: string) => (t.length > 11 ? `${t.slice(0, 10)}…` : t);
  const autres = $derived([plan.autresPresents ? `+${plan.autresPresents} autour du feu` : '', plan.autresLoin ? `+${plan.autresLoin} à l’écart` : ''].filter(Boolean));
  const resume = $derived.by(() => {
    if (!etats.length) return 'Le feu attend : personne encore autour.';
    const noms = (l: Etat[]) => l.map((e) => e.frere.prenom).join(', ');
    const la = etats.filter((e) => !e.ecart), loin = etats.filter((e) => e.ecart);
    return `Autour du feu : ${la.length ? noms(la) : 'personne'}${loin.length ? `. À l’écart : ${noms(loin)}` : ''}.`;
  });
  const clavier = (e: KeyboardEvent, id: string) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onchoisir(id); } };
</script>

{#snippet personne(s: Siege, ton: 'fort' | 'doux' | 'moyen' | 'rouge')}
  <g class="pion" role="button" tabindex="0" aria-pressed={s.etat.frere.id === choisi} aria-label={`${s.etat.frere.prenom} : ${phrase(s.etat)}`}
    onclick={() => onchoisir(s.etat.frere.id)} onkeydown={(e) => clavier(e, s.etat.frere.id)}>
    {#if s.etat.frere.id === choisi}<ellipse cx={s.x} cy={s.y + 1} rx={s.r + 8} ry={s.r * 0.62 + 7} fill="none" stroke="var(--encre)" stroke-width="2" />{/if}
    <Jeton x={s.x} y={s.y} r={s.r} h={s.r > 16 ? 16 : 12} {ton} lettre={initiale(s.etat.frere.prenom)} />
    {#if s.nom}<text x={s.x} y={s.y + s.r * 0.62 + 17} text-anchor="middle" font-size="12" fill={s.etat.ecart || s.etat.frere.id === choisi ? 'var(--encre)' : 'var(--gris)'}>{coupe(s.etat.frere.prenom)}</text>{/if}
  </g>
{/snippet}

<svg class="scene" viewBox="0 56 392 298" role="group" aria-label={resume}>
  <ellipse cx="180" cy="186" rx="166" ry="112" fill="var(--ombre)" />
  <ellipse cx="180" cy="176" rx="166" ry="112" fill="var(--sol)" stroke="var(--arete)" />
  <ellipse cx="180" cy="186" rx="98" ry="66" fill="var(--ombre)" />
  <ellipse cx="180" cy="176" rx="98" ry="66" fill="var(--r-carte)" stroke="var(--arete)" />
  {#if !etats.length}
    {#each [[108, 114], [252, 114], [44, 182], [316, 182], [104, 246], [256, 246]] as [x, y] (`${x}-${y}`)}
      <ellipse cx={x} cy={y - 8} rx="22" ry="13.6" fill="none" stroke="var(--moyen-1)" stroke-width="1.5" stroke-dasharray="4 5" />
    {/each}
  {/if}
  {#each plan.presents.filter((s) => s.y <= 176) as s (s.etat.frere.id)}{@render personne(s, TONS[(rang.get(s.etat.frere.id) ?? 0) % 3])}{/each}
  <g aria-hidden="true">
    <path d="M132 182L146 172L232 206L218 218Z" fill="var(--moyen-3)" stroke="var(--arete)" stroke-linejoin="round" />
    <path d="M218 172L232 182L146 218L132 206Z" fill="var(--moyen-2)" stroke="var(--arete)" stroke-linejoin="round" />
    <path class="flamme" d="M180 92C208 126 224 146 222 170C220 194 202 204 180 204C158 204 138 193 138 169C138 150 148 137 160 128C160 144 167 150 172 150C166 128 170 110 180 92Z" fill="var(--fort-1)" />
    <path class="flamme coeur" d="M182 142C198 160 204 170 202 182C200 194 192 200 180 200C168 200 159 192 159 181C159 170 168 162 172 155C176 165 182 168 186 166C182 156 180 150 182 142Z" fill="var(--moyen-1)" />
  </g>
  {#each plan.presents.filter((s) => s.y > 176) as s (s.etat.frere.id)}{@render personne(s, TONS[(rang.get(s.etat.frere.id) ?? 0) % 3])}{/each}
  {#each plan.loin as s, i (s.etat.frere.id)}
    <path d={chemins[i]} fill="none" stroke="var(--moyen-2)" stroke-width="2" stroke-dasharray="3 7" stroke-linecap="round" aria-hidden="true" />
    {@render personne(s, 'rouge')}
  {/each}
  {#each autres as ligne, i (ligne)}<text x="4" y={72 + i * 17} font-size="12" fill="var(--gris)">{ligne}</text>{/each}
</svg>

<style>
  svg text { font-family: var(--sans); }
  svg :global(text.t) { font-family: var(--serif); font-weight: 500; }
  .pion { cursor: pointer; }
  .pion:focus { outline: none; }
  .pion:focus-visible { outline: 2px solid var(--encre); outline-offset: 2px; }
  .flamme { transform-origin: 180px 204px; animation: souffle 3.2s ease-in-out infinite; }
  .coeur { animation-delay: -1.3s; }
  @keyframes souffle { 0%, 100% { transform: scale(1, 1); } 50% { transform: scale(0.97, 1.035); } }
  @media (prefers-reduced-motion: reduce) { .flamme { animation: none; } }
</style>
