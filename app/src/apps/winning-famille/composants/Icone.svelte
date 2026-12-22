<script lang="ts">
  // Les traits de la maquette, sur une grille de 24.
  const TRACES: Record<string, string> = {
    tel: 'M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2z',
    enveloppe: 'M4 6h16v12H4zM4 7l8 6 8-6',
    cafe: 'M5 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10.5h1.5a2.5 2.5 0 0 1 0 5H17M9 3v3M13 3v3',
    bol: 'M3 10h18c0 5-4 8-9 8s-9-3-9-8zM8 21h8M9 3c-1 1.5 1 2.5 0 4M14 3c-1 1.5 1 2.5 0 4',
    maison: 'M3 11l9-7.5 9 7.5M5.5 9.5V20h13V9.5M10 20v-5.5h4V20',
    service: 'M3 17l4-4c1-1 2.5-1.2 4-.5l2 1h3a1.5 1.5 0 0 1 0 3h-5M3 21l3-2.5 8 1 7-5a1.5 1.5 0 0 0-2-2l-3 2M16 3.5c-1-1.3-3.5-.8-3.5 1.2 0 1.8 2 3 3.5 4.3 1.5-1.3 3.5-2.5 3.5-4.3 0-2-2.5-2.5-3.5-1.2z',
    velo: 'M2.5 16a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M14.5 16a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M6 16l4-7h6l2 7M10 9l3 7h-7M9 6h3',
    goutte: 'M12 3c3 3.6 4.5 6 4.5 8.5a4.5 4.5 0 0 1-9 0C7.5 9 9 6.6 12 3zM6 20h12',
    porte: 'M6 21V3h10v18M3 21h18M13 12v.1',
    question: 'M4 5h16v11H10l-5 4v-4H4zM10 9a2 2 0 1 1 2.5 2c-.4.2-.5.5-.5 1M12 13.6v.1',
    coche: 'M5 12.5l4.5 4.5L19 7.5',
    crayon: 'M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19zM14 7l3 3',
    etoile: 'M12 3.5l2.5 5.4 5.9.7-4.4 4 1.2 5.8L12 16.5l-5.2 2.9L8 13.6l-4.4-4 5.9-.7z',
    plus: 'M12 5v14M5 12h14'
  };
  let { nom, taille = 24, trait = 1.6 }: { nom: string; taille?: number; trait?: number } = $props();
</script>

<svg width={taille} height={taille} viewBox="0 0 24 24" aria-hidden="true"><path d={TRACES[nom] ?? ''} fill="none" stroke="currentColor" stroke-width={trait} stroke-linecap="round" stroke-linejoin="round" /></svg>

<style>svg { display: block; flex-shrink: 0; }</style>
