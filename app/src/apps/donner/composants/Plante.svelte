<script lang="ts" module>
  import type { TypeGeste } from '../modele.ts';
  // Une plante par sorte de geste, dessinée depuis son pied (0,0), vers le haut.
  const tige = (h: number) => `M0 0Q2 ${-h / 2} 0 ${-h}`;
  export const PLANTES: Record<TypeGeste, { trait: string; plein: string }> = {
    repas: { trait: tige(30), plein: 'M0-40q4 4 0 9q-4-5 0-9zM0-30q7-3 6-9q-6 2-6 9zM0-30q-7-3-6-9q6 2 6 9zM0-22q7-3 6-9q-6 2-6 9zM0-22q-7-3-6-9q6 2 6 9z' },
    temps: { trait: `${tige(30)}M0-31a8 8 0 1 0 0-16a8 8 0 1 0 0 16zM0-31v-12M0-36l4-4M0-38l-4-4`, plein: '' },
    service: { trait: `${tige(40)}M0-10l-8-7M0-10l8-7M0-19l-7-7M0-19l7-7M0-28l-6-6M0-28l6-6M0-35l-4-5M0-35l4-5`, plein: '' },
    cadeau: { trait: tige(30), plein: 'M0-44a4.5 4.5 0 0 1 3 8a4.5 4.5 0 0 1 5 7a4.5 4.5 0 0 1-8 1a4.5 4.5 0 0 1-8-1a4.5 4.5 0 0 1 5-7a4.5 4.5 0 0 1 3-8zM0-37a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5z' },
    argent: { trait: `${tige(38)}M0-20l-8-9M0-28l7-8`, plein: 'M0-43a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM-8-33a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM7-40a4 4 0 1 0 0 8a4 4 0 1 0 0-8z' },
    mot: { trait: `${tige(36)}M0-36l0-11M0-36l9-6M0-36l9 5M0-36l-9 5M0-36l-9-6`, plein: 'M0-49a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM9-44a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM9-33a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM-9-33a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM-9-44a2 2 0 1 0 0 4a2 2 0 1 0 0-4z' }
  };
</script>

<script lang="ts">
  let { type, x = 0, y = 0, echelle = 1 }: { type: TypeGeste; x?: number; y?: number; echelle?: number } = $props();
</script>

<g transform="translate({x} {y}) scale({echelle})">
  <path d={PLANTES[type].trait} fill="none" stroke="var(--encre)" stroke-width="1.3" stroke-linecap="round" />
  {#if PLANTES[type].plein}<path d={PLANTES[type].plein} fill="var(--encre)" fill-rule="evenodd" />{/if}
</g>
