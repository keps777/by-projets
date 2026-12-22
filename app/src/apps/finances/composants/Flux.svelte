<script lang="ts">
  // La paie qui se partage : quatre courants, proportionnels aux montants.
  import { auDollar, dollars } from '../logique/argent.ts';
  import type { Parts } from '../logique/repartition.ts';
  import Bloc from './Bloc.svelte';

  let { parts, details }: { parts: Parts; details: [string, string, string, string] } = $props();
  const TONS = ['clair', 'moyen', 'sombre', 'vide'] as const;
  const bandes = $derived.by(() => {
    const valeurs = [parts.donner, parts.objectifs, parts.charges, parts.vivre];
    const total = valeurs.reduce((a, b) => a + b, 0) || 1;
    // Chaque bloc garde la place de son étiquette.
    const hauteurs = valeurs.map((v) => Math.max(58, Math.round((v / total) * 380)));
    const barre = hauteurs.reduce((a, b) => a + b, 0);
    let gauche = 50, droite = 16;
    return valeurs.map((v, i) => {
      const h = hauteurs[i];
      const b = { i, v, h, g: gauche, d: droite, nom: ['Donner', 'Objectifs', 'Charges', 'À vivre'][i], ton: TONS[i] };
      gauche += h; droite += h + 18;
      return { ...b, barre };
    });
  });
  const barre = $derived(bandes[0].barre);
  const fond = ['var(--encre)', 'var(--moyen)', 'var(--sombre)', 'var(--cadre)'];
</script>

<svg class="dessin" viewBox="0 0 392 {barre + 90}" role="img" aria-label={`Donner ${dollars(parts.donner)}, objectifs ${dollars(parts.objectifs)}, charges ${dollars(parts.charges)}, à vivre ${dollars(parts.vivre)}`}>
  <Bloc x={8} y={50} w={42} h={barre} p={13} />
  <text class="serif-titre" transform="translate(36 {50 + barre / 2}) rotate(-90)" font-size="21" text-anchor="middle" fill="var(--papier)">Ma paie</text>
  {#each bandes as b (b.i)}
    <path d="M63 {b.g}C150 {b.g} 150 {b.d} 232 {b.d}v{b.h}C150 {b.d + b.h} 150 {b.g + b.h} 63 {b.g + b.h}z" fill={fond[b.i]} />
    <Bloc x={232} y={b.d} w={26} h={b.h} p={11} ton={b.ton} />
    {@const m = b.d + b.h / 2}
    <text x="282" y={m - 13} font-size="14" font-weight="600" fill="var(--encre)">{b.nom}</text>
    <text class="serif-titre" x="282" y={m + 10} font-size="25" fill="var(--encre)">{dollars(auDollar(b.v))}</text>
    <text x="282" y={m + 27} font-size="12" fill="var(--gris)">{details[b.i]}</text>
  {/each}
</svg>
