<script lang="ts">
  let { actif }: { actif: 'depenses' | 'calendrier' } = $props();
</script>

<nav class="segments" aria-label="Cahier">
  <a href="/finances/cahier" aria-current={actif === 'depenses' ? 'page' : undefined}>Dépenses</a>
  <a href="/finances/calendrier" aria-current={actif === 'calendrier' ? 'page' : undefined}>Calendrier</a>
</nav>
