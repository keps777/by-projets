<script lang="ts" module>
  export const TRACES = {
    repas: 'M3 12h18a9 8 0 0 1-18 0zM8 21h8M9 3c-1.4 2 1.4 3 0 5.5M14.5 3c-1.4 2 1.4 3 0 5.5',
    cadeau: 'M4.5 11h15v10h-15zM3 7h18v4H3zM12 7v14M12 7C9 7 6.5 5.5 8 3.6S12 4 12 7c0-3 2.5-5.3 4-3.4S15 7 12 7',
    argent: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM15 9.2c-.6-1-1.7-1.5-3-1.5-1.6 0-2.7.9-2.7 2.1 0 2.9 5.7 1.5 5.7 4.4 0 1.3-1.3 2.2-3 2.2-1.4 0-2.6-.6-3.2-1.7M12 5.8v12.4',
    temps: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 7v5l3.5 2.2',
    service: 'M3 14.5h3.5l4 1.5h3.5a1.5 1.5 0 0 1 0 3H10M3 20.5h4l5 1 8.5-4.5a1.6 1.6 0 0 0-1.6-2.7L15.5 16M14.5 11.5s-4-2.3-4-5.3a2.2 2.2 0 0 1 4-1.3 2.2 2.2 0 0 1 4 1.3c0 3-4 5.3-4 5.3z',
    mot: 'M3 6h18v12.5H3zM3.5 6.5L12 13.5l8.5-7',
    oeil: 'M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z',
    plus: 'M12 5v14M5 12h14',
    coche: 'M5 12l5 5 9-10'
  };
</script>

<script lang="ts">
  let { nom, taille = 22, trait = 1.6 }: { nom: keyof typeof TRACES; taille?: number; trait?: number } = $props();
</script>

<svg width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={trait} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={TRACES[nom]} /></svg>

<style>
  svg { display: block; flex: none; }
</style>
