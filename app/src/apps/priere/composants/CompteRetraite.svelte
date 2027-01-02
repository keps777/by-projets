<script lang="ts">
  // Pendant une retraite : ce qui reste, puis un son doux quand la durée est atteinte (spec §22).
  import { untrack } from 'svelte';
  import { secondesChrono } from '../magasin.svelte.ts';
  import { resteRetraite } from '../retraites.ts';
  import { dureeChrono } from '../logique.ts';
  import { sonner } from '../son.ts';

  let { minutes }: { minutes: number } = $props();
  const reste = $derived(resteRetraite(secondesChrono(), minutes));
  // On ne sonne que si la durée s'atteint sous nos yeux, une seule fois.
  let attend = untrack(() => reste > 0);
  $effect(() => { if (reste === 0 && attend) { attend = false; sonner(); } });
</script>

<p role="status" class:fait={reste === 0}>{reste ? `Retraite de ${minutes} min · encore ${dureeChrono(reste)}` : `✓ ${minutes} min : dis Amen pour la compter`}</p>

<style>
  p { margin: -4px 0 12px; text-align: center; font-size: 15px; color: var(--gris); font-variant-numeric: tabular-nums; }
  .fait { color: var(--encre); font-weight: 600; font-size: 17px; }
</style>
