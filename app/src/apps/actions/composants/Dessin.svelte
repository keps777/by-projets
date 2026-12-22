<script lang="ts">
  // Les dessins au trait des Actions (spec §33) : un seul tracé par icône, couleur du texte.
  let { nom, taille = 24, trait = 1.8 }: { nom: string; taille?: number; trait?: number } = $props();
  const TRACES: Record<string, string> = {
    voix: 'M4 9.5h4L16 5v13l-8-4.5H4zM7 13.5l1.5 6h2.5l-1-5M19 9.5a3.5 3.5 0 0 1 0 4',
    etude: 'M2.5 9.5L12 5l9.500 4.500L12 14zM6.500 11.800v4.400c3 2.400 8 2.400 11 0v-4.400M21.500 9.500v5',
    film: 'M3.500 5.500h17v13h-17zM10 9l5 3-5 3z',
    feuilles: 'M8 3.500h11v14H8zM5 7v13.500h11M11 8h5M11 11.500h5',
    globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
    plus: 'M12 5v14M5 12h14',
    flamme: 'M12 3c1 4 5.500 5.500 5.500 10.500a5.500 5.500 0 0 1-11 0c0-2 1-3.500 2.500-4.500 0 1.500.500 2.500 1.500 3 0-4 .500-6 1.500-9z',
    sac: 'M5 8.500h14l-1 12H6zM9 8.500V7a3 3 0 0 1 6 0v1.500',
    lettre: 'M3.500 6h17v12h-17zM4 7l8 6 8-6',
    fleche: 'M4 12h15M13 6l6 6-6 6',
    coche: 'M5 12.500l4.500 4.500L19 7.500',
    medaille: 'M12 3.500a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM9.500 9.500l2 2 3.500-3.500M9 15l-1.500 6 4.500-2.500 4.500 2.500L15 15',
    personnes: 'M9 4.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.300 3.300 0 0 1 0 6.400M18 14.500c2.200.800 3.500 2.700 3.500 5.500',
    carte: 'M3.500 6h17v12h-17zM12 9v6M9.500 11h5',
    lieu: 'M12 21s-6.500-5.800-6.500-11a6.500 6.500 0 0 1 13 0c0 5.200-6.500 11-6.500 11zM12 8a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400z',
    tasse: 'M5 9.500h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 11h1.500a2.500 2.500 0 0 1 0 5H16M8.500 3v3M12.500 3v3',
    bus: 'M6 4h12a2 2 0 0 1 2 2v11H4V6a2 2 0 0 1 2-2zM4 11h16M7 17v3M17 17v3M8 14h.010M16 14h.010',
    drapeau: 'M6 21V4M6 5h11l-2.500 3.500L17 12H6',
    calendrier: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4',
    nuage: 'M7 18h10.500a3.700 3.700 0 0 0 .500-7.300A5.500 5.500 0 0 0 7.500 9.500 4.300 4.300 0 0 0 7 18z',
    eclaircie: 'M6 20h9.500a3.200 3.200 0 0 0 .300-6.400 4.800 4.800 0 0 0-9.200-1A3.800 3.800 0 0 0 6 20zM16.500 4v1.500M21.500 9H20M20 5.500l-1 1M13.500 7.500a3.200 3.200 0 0 1 5.500 3.800',
    soleil: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300L7 7M17 17l1.700 1.700M18.700 5.300L17 7M7 17l-1.700 1.700',
    copier: 'M9 9h11v11H9zM5 15H4V4h11v1'
  };
</script>

<svg width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={trait} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={TRACES[nom] ?? TRACES.coche} /></svg>
