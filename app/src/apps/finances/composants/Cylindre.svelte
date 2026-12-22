<script lang="ts">
  // Le reste d'une enveloppe, comme un niveau dans un verre.
  let { part }: { part: number } = $props();
  const haut = $derived(49 - Math.round(Math.max(0, Math.min(1, part)) * 40));
</script>

<svg width="54" height="58" viewBox="0 0 54 58" aria-hidden="true">
  <path d="M0 9V49A27 9 0 0 0 54 49V9" fill="var(--papier)" stroke="var(--sombre)" stroke-width="1.5" />
  {#if part > 0}
    <path d="M0 {haut}V49A27 9 0 0 0 54 49V{haut}z" fill="var(--moyen)" />
    <ellipse cx="27" cy={haut} rx="27" ry="9" fill="var(--encre)" />
  {/if}
  <ellipse cx="27" cy="9" rx="27" ry="9" fill="none" stroke="var(--sombre)" stroke-width="1.5" />
</svg>
