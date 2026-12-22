<script lang="ts">
  let { actif }: { actif: 'cahier' | 'sujets' | 'personnes' | 'psaumes' } = $props();
  const VUES = [['cahier', 'Mercis'], ['sujets', 'Sujets'], ['personnes', 'Personnes'], ['psaumes', 'Psaumes']] as const;
</script>

<nav class="puces" aria-label="Cahier">
  {#each VUES as [vue, nom] (vue)}<a class="puce" href="/priere/{vue}" aria-current={vue === actif ? 'page' : undefined}>{nom}</a>{/each}
</nav>

<style>
  nav { margin: -6px 0 16px; flex: none; }
</style>
