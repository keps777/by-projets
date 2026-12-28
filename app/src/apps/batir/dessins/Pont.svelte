<script lang="ts">
  // Le pont de pierre : chaque geste du mois pose une pierre, depuis les deux rives.
  import { PIERRES_DU_PONT as TOTAL, rangDeArche, pluriel, dans } from '../logique.ts';
  import { couper } from '../chemin.ts';
  import { CLAIR, DOUX, ROUGE, VIDE, trace, type Point } from './formes.ts';

  let { faits, nom }: { faits: number; nom: string } = $props();

  const cx = 191, cy = 196, R = 146, r = 92, dx = 16, dy = -13;
  const sur = (rayon: number, a: number, ox = 0, oy = 0): Point => [cx + rayon * Math.cos(a) + ox, cy - rayon * Math.sin(a) + oy];
  const arche = Array.from({ length: TOTAL }, (_, i) => {
    const a0 = Math.PI * (1 - i / TOTAL) - 0.008, a1 = Math.PI * (1 - (i + 1) / TOTAL) + 0.008;
    const pas = [0, 1, 2, 3, 4].map((k) => a0 + ((a1 - a0) * k) / 4);
    return {
      rang: rangDeArche(i),
      dessus: trace([...pas.map((a) => sur(R, a)), ...[...pas].reverse().map((a) => sur(R, a, dx, dy))]),
      cote: trace([sur(R, a1), sur(R, a1, dx, dy), sur(r, a1, dx, dy), sur(r, a1)]),
      face: trace([...pas.map((a) => sur(R, a)), ...[...pas].reverse().map((a) => sur(r, a))])
    };
  });
  const rives = $derived([{ x: 2, jeton: 26, mot: 'Toi', lettre: 'T' }, { x: 300, jeton: 356, mot: couper(nom, 9), lettre: nom.slice(0, 1).toUpperCase() }]);
</script>

<svg class="scene" viewBox="0 0 392 262" role="img" aria-label={`Le pont entre toi et ${dans(nom)} : ${pluriel(faits, 'pierre')} posée${faits > 1 ? 's' : ''} ce mois`}>
  <path d="M0 232H392V262H0Z" style="fill: var(--ombre); opacity: 0.55" />
  {#each [[230, 92, 70], [244, 180, 100], [256, 110, 56], [238, 250, 40]] as [y, x, l] (y)}<path d={`M${x} ${y}h${l}`} style="stroke: var(--arete); stroke-width: 3; stroke-linecap: round" />{/each}
  {#each arche as p, i (i)}
    {@const v = p.rang < faits ? CLAIR : p.rang === faits ? ROUGE : VIDE}
    <g style="stroke: var(--arete); stroke-linejoin: round" class:attend={p.rang > faits}>
      <path d={p.dessus} style:fill={v.dessus} /><path d={p.cote} style:fill={v.cote} />
      <path d={p.face} style:fill={v.face} stroke-dasharray={p.rang > faits ? '4 4' : undefined} />
    </g>
  {/each}
  {#each rives as b (b.x)}
    <g style="stroke: var(--arete); stroke-linejoin: round">
      <path d={trace([[b.x, 196], [b.x + 74, 196], [b.x + 74, 244], [b.x, 244]])} style:fill={DOUX.face} />
      <path d={trace([[b.x, 196], [b.x + 16, 183], [b.x + 90, 183], [b.x + 74, 196]])} style:fill={DOUX.dessus} />
      <path d={trace([[b.x + 74, 196], [b.x + 90, 183], [b.x + 90, 231], [b.x + 74, 244]])} style:fill={DOUX.cote} />
    </g>
    <text x={b.x + 37} y="228" class="mot" class:long={b.mot.length > 5} style="fill: var(--encre)">{b.mot}</text>
    <ellipse cx={b.jeton + 4} cy="193" rx="21" ry="10" style="fill: var(--ombre)" />
    <g style="stroke: var(--arete)">
      <path d={`M${b.jeton - 19} 176v13a19 10 0 0 0 38 0v-13Z`} style:fill={CLAIR.face} />
      <ellipse cx={b.jeton} cy="176" rx="19" ry="11" style:fill={CLAIR.dessus} />
    </g>
    <text x={b.jeton} y="181" class="lettre" style:fill={CLAIR.encre}>{b.lettre}</text>
  {/each}
  <text x={cx} y="166" class="compte" style="fill: var(--encre)">{faits}</text>
  <text x={cx} y="188" class="legende" style="fill: var(--gris)">{faits > 1 ? 'pierres' : 'pierre'} ce mois</text>
</svg>

<style>
  text { text-anchor: middle; font-family: var(--serif); font-weight: 500; }
  .mot { font-size: 22px; }
  .mot.long { font-size: 15px; }
  .lettre { font-size: 15px; }
  .compte { font-size: 44px; }
  .legende { font-family: var(--sans); font-size: 12px; font-weight: 400; }
  .attend { opacity: 0.9; }
</style>
