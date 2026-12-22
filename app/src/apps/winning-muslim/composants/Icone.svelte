<script lang="ts">
  let { nom, taille = 24 }: { nom: string; taille?: number } = $props();
  const TRACES: Record<string, string> = {
    personne: 'M12 7a4 4 0 1 0 0 8a4 4 0 1 0 0-8M5 21c1-4 3.6-5.5 7-5.5s6 1.5 7 5.5M12 2v2M5.5 4.5l1.4 1.4M18.5 4.5l-1.4 1.4',
    livre: 'M3 5.5c3-1 6-1 9 1 3-2 6-2 9-1V19c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6.5V20',
    anneaux: 'M12 3.3a5.2 5.2 0 1 0 0 10.4a5.2 5.2 0 1 0 0-10.4M8.3 9.8a5.2 5.2 0 1 0 0 10.4a5.2 5.2 0 1 0 0-10.4M15.7 9.8a5.2 5.2 0 1 0 0 10.4a5.2 5.2 0 1 0 0-10.4',
    croix: 'M12 2.5v19M6 8.5h12',
    rouleau: 'M6 4h11a2 2 0 0 1 2 2v11a3 3 0 0 1-3 3H8M6 4a2 2 0 0 0-2 2v2h4V6a2 2 0 0 0-2-2zM8 8v9a3 3 0 0 1-3 3M11 9h5M11 13h5',
    balance: 'M12 4v16M7 20h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z',
    oeil: 'M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12zM12 9.2a2.8 2.8 0 1 0 0 5.6a2.8 2.8 0 1 0 0-5.6',
    'oeil-barre': 'M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12zM4 20L20 4',
    bible: 'M6 3h12v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM4 18.5A2 2 0 0 1 6 17h12M11 7v6M8.5 9h5',
    loupe: 'M11 4.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M16 16l5 5'
  };
</script>

<svg width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={TRACES[nom]} /></svg>
