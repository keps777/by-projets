<script lang="ts">
  // Le solde prévu, avec son point le plus bas.
  import { auDollar, dollars } from '../logique/argent.ts';
  import type { Point } from '../logique/calendrier.ts';

  let { points, plusBas }: { points: Point[]; plusBas: Point } = $props();
  const trace = $derived.by(() => {
    const min = Math.min(0, plusBas.cents), max = Math.max(...points.map((p) => p.cents), min + 1);
    const x = (i: number) => 8 + (i / Math.max(1, points.length - 1)) * 376;
    const y = (c: number) => 10 + (1 - (c - min) / (max - min)) * 70;
    const ligne = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.cents).toFixed(1)}`).join('');
    const i = points.indexOf(plusBas);
    return { ligne, x: x(i), y: y(plusBas.cents), zero: y(0) };
  });
  const texte = $derived(`${dollars(auDollar(plusBas.cents))} au plus bas`);
</script>

<svg class="dessin" viewBox="0 0 392 112" role="img" aria-label={`Solde prévu : ${texte}`}>
  <path d="{trace.ligne}L384 96L8 96z" fill="var(--cadre)" />
  <path d={trace.ligne} fill="none" stroke="var(--encre)" stroke-width="2.5" />
  {#if plusBas.cents < 0}<path d="M8 {trace.zero}H384" stroke="var(--gris)" stroke-dasharray="3 5" />{/if}
  <circle cx={trace.x} cy={trace.y} r="6" fill="var(--papier)" stroke="var(--encre)" stroke-width="3" />
  <text x={Math.min(300, Math.max(80, trace.x))} y="108" font-size="13" font-weight="600" text-anchor="middle" fill="var(--encre)">{texte}</text>
</svg>
