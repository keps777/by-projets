<script lang="ts">
  import { SIGNES, type NomSigne } from './signes.ts';
  let { nom, taille = 24 }: { nom: NomSigne; taille?: number } = $props();
</script>

<svg width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={SIGNES[nom]} /></svg>
