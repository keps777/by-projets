<script lang="ts">
  let { valeur, total, nom = 'Progression' }: { valeur: number; total: number | null; nom?: string } = $props();
  const pct = $derived(total ? Math.min(100, Math.round((valeur / total) * 100)) : 0);
</script>

{#if total}
  <div class="barre" role="progressbar" aria-label={nom} aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct}><span style:width="{pct}%"></span></div>
{/if}
