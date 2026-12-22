<script lang="ts">
  // L'arbre des miens : « Toi » au pied, le trait du rond dit l'étape.
  import { initiale } from '../logique.ts';
  import type { Proche } from '../modele.ts';
  import { BOIS, TRAITS } from './arbre.ts';

  let { gens }: { gens: Proche[] } = $props();
  const PLACES = [[148, 232], [249, 228], [54, 281], [339, 286], [136, 82], [249, 74], [46, 136], [345, 143], [196, 148]];
  const AMAS = [[58, 165], [120, 95], [196, 60], [270, 90], [335, 175], [95, 210], [170, 165], [240, 165], [300, 240], [70, 250]];
  // Feuillage fixe : la même graine donne toujours le même arbre.
  let graine = 7;
  const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  const FEUILLES = AMAS.flatMap(([x, y]) => Array.from({ length: 24 }, () => ({ x: x + (alea() - 0.5) * 92, y: y + (alea() - 0.5) * 76, r: Math.floor(alea() * 360), t: Math.floor(alea() * 3) })));
  const court = (t: string) => (t.length > 13 ? t.slice(0, 12) + '…' : t);
</script>

<div class="arbre">
  <svg viewBox="0 0 392 500" aria-hidden="true">
    {#each FEUILLES as f, i (i)}<path class="feuille f{f.t}" d="M0 0Q8-6.500 16 0Q8 6.500 0 0Z" transform="translate({f.x.toFixed(1)} {f.y.toFixed(1)}) rotate({f.r})" />{/each}
    {#each BOIS as d, i (i)}<path class="bois" {d} />{/each}
    {#each TRAITS as [d, w], i (i)}<path class="veine" {d} stroke-width={w} />{/each}
    <path class="sol" d="M14 486q90-12 180-2t184-1" />
    <circle class="toi" cx="196" cy="392" r="29" />
    <text class="initiale inverse" x="196" y="400">T</text>
    <circle class="ici" cx="220" cy="372" r="8" />
    <rect class="etiquette" x="176" y="426" width="40" height="18" rx="9" /><text class="nom fort" x="196" y="439">Toi</text>
    {#each gens.slice(0, PLACES.length) as p, i (p.id)}
      {@const [x, y] = PLACES[i]}
      <circle class="noeud {p.etape ?? 'libre'}" cx={x} cy={y} r="23" />
      <text class="initiale" class:inverse={p.etape === 'jesus'} x={x} y={y + 7}>{initiale(p.nom)}</text>
      <text class="nom" x={x} y={y + 40}>{court(p.nom)}</text>
    {/each}
  </svg>
  {#each gens.slice(0, PLACES.length) as p, i (p.id)}
    <a href="/winning-famille/proche/{p.id}" aria-label="{p.nom} dans l’arbre" style:left="{(PLACES[i][0] / 392) * 100}%" style:top="{(PLACES[i][1] / 500) * 100}%"></a>
  {/each}
</div>

<style>
  .arbre { position: relative; }
  svg { display: block; width: 100%; height: auto; }
  a { position: absolute; width: 48px; height: 48px; margin: -24px 0 0 -24px; border-radius: 24px; }
  .f0 { fill: var(--cadre); stroke: var(--trait); }
  .f1 { fill: var(--trait); }
  .f2 { fill: var(--papier); stroke: var(--gris); stroke-width: 0.8; opacity: 0.75; }
  .bois { fill: #6e6e72; }
  .veine { fill: none; stroke: var(--papier); opacity: 0.6; }
  .sol { fill: none; stroke: var(--gris); stroke-width: 1.500; stroke-linecap: round; }
  .noeud { fill: var(--carte-papier); stroke: var(--gris); }
  .noeud.jesus { fill: var(--encre); stroke: var(--encre); }
  .noeud.cherche { stroke: var(--encre); stroke-width: 2.500; }
  .noeud.ecoute { stroke-width: 1.200; }
  .noeud.prie { stroke-width: 1.200; stroke-dasharray: 3 4; }
  .noeud.libre { fill: var(--cadre); stroke: none; }
  .toi { fill: var(--encre); }
  .ici { fill: var(--rouge); stroke: var(--papier); stroke-width: 2.500; }
  .initiale { font-family: var(--serif); font-size: 20px; fill: var(--encre); text-anchor: middle; }
  .initiale.inverse { fill: var(--papier); }
  .nom { font-family: var(--sans); font-size: 12px; fill: var(--encre); text-anchor: middle; paint-order: stroke; stroke: var(--papier); stroke-width: 4px; stroke-linejoin: round; }
  .nom.fort { font-weight: 700; stroke: none; }
  .etiquette { fill: var(--papier); }
</style>
