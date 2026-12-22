<script lang="ts">
  // Les petits dessins au trait des pastilles.
  let { nom }: { nom: 'livre' | 'coche' | 'lignee' | 'plume' | 'coeur' | 'cadenas' } = $props();
  const D = {
    livre: 'M12 6c-2-1.5-5-2-8-1v13c3-1 6-.5 8 1c2-1.5 5-2 8-1V5c-3-1-6-.5-8 1zM12 6v13',
    coche: 'M5 12.5l4.5 4.5L19 7.5',
    lignee: 'M9.5 5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M3.500 19a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0M15.500 19a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0M12 7.500V11M6 16.500V14c0-2 1-3 3-3h6c2 0 3 1 3 3v2.500',
    plume: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
    coeur: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.600a4 4 0 0 1 7 2.600c0 5.600-7 10-7 10z',
    cadenas: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3'
  };
</script>

<svg viewBox="0 0 24 24" style="width: 22px; height: 22px" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={D[nom]} /></svg>
