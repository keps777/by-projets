<script lang="ts">
  // La maison en 25 briques : les posées en encre, la prochaine en rouge.
  import { dollars } from '../logique/argent.ts';
  import { brique, briquesPosees, pourcent } from '../logique/objectifs.ts';
  import Bloc from './Bloc.svelte';

  let { mis, cible }: { mis: number; cible: number } = $props();
  const posees = $derived(briquesPosees(cible, mis));
  const cases = Array.from({ length: 25 }, (_, i) => ({ i, x: 40 + (i % 5) * 59, y: 278 - Math.floor(i / 5) * 35 }));
</script>

<svg class="dessin" viewBox="0 0 392 336" role="img" aria-label={`Maison de 25 briques de ${dollars(brique(cible))} : ${posees} posées`}>
  <Bloc x={16} y={312} w={340} h={12} p={30} ton="sombre" />
  {#each cases as c (c.i)}
    <Bloc x={c.x} y={c.y} w={56} h={32} p={18} ton={c.i < posees ? 'clair' : c.i === posees ? 'ici' : 'vide'} />
    {#if c.i === posees}<text x={c.x + 28} y={c.y + 21} font-size="13" font-weight="700" text-anchor="middle" fill="var(--papier)">+1</text>{/if}
  {/each}
  <Bloc x={262} y={38} w={26} h={50} p={12} ton="vide" />
  <path d="M186 30l18-11.2L364 116.8l-18 11.2z" fill="var(--cadre)" stroke="var(--sombre)" stroke-width="1.5" stroke-linejoin="round" />
  <path d="M26 128L186 30L346 128z" fill="var(--carte-papier)" stroke="var(--sombre)" stroke-width="1.5" stroke-linejoin="round" />
  <text class="serif-titre" x="186" y="92" font-size="34" text-anchor="middle" fill="var(--encre)">{pourcent(mis, cible)} %</text>
</svg>
